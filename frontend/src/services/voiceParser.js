// Voice Command Parser for MSME Financial Intelligence
// Parses natural language commands into structured data

export const parseVoiceCommand = (transcript) => {
  if (!transcript || transcript.trim() === '') {
    return {
      success: false,
      error: 'No command provided',
    };
  }

  const command = transcript.toLowerCase().trim();

  // Try to parse different command types
  const transactionResult = parseTransactionCommand(command);
  if (transactionResult.success) {
    return transactionResult;
  }

  const invoiceResult = parseInvoiceCommand(command);
  if (invoiceResult.success) {
    return invoiceResult;
  }

  const receivableResult = parseReceivableCommand(command);
  if (receivableResult.success) {
    return receivableResult;
  }

  const payableResult = parsePayableCommand(command);
  if (payableResult.success) {
    return payableResult;
  }

  // Last resort: try to extract just the amount and create a simple transaction
  const fallbackResult = parseFallbackCommand(command);
  if (fallbackResult.success) {
    return fallbackResult;
  }

  return {
    success: false,
    error: 'Could not understand the command. Try: "Add expense of ₹5000 for fuel" or use the text input below.',
  };
};

// Fallback parser - extracts amount and creates simple transaction
const parseFallbackCommand = (command) => {
  // Try to find any amount in the command
  const amountMatch = command.match(/[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (!amountMatch) {
    return { success: false };
  }

  const amount = parseAmount(amountMatch[1]);
  if (amount === null) {
    return { success: false };
  }

  // Try to determine type from keywords
  const expenseKeywords = ['expense', 'spend', 'spent', 'paid', 'cost', 'buy', 'purchase', 'bought', 'fuel', 'food', 'rent', 'salary', 'bill', 'payment', 'out', 'gave'];
  const incomeKeywords = ['income', 'received', 'earned', 'sale', 'sold', 'revenue', 'profit', 'got', 'made', 'in', 'got'];
  
  let transactionType = 'expense'; // Default to expense
  if (incomeKeywords.some(kw => command.includes(kw))) {
    transactionType = 'income';
  } else if (expenseKeywords.some(kw => command.includes(kw))) {
    transactionType = 'expense';
  }

  // Extract description - remove amount and common words
  let description = command
    .replace(/[₹rsinr]*\s*[\d,]+(?:\.\d{1,2})?/gi, '')
    .replace(/(?:add|record|log|create|enter|new|an?|of|for|from|to|on|the|a|expense|income|spend|spent|received|earned|sale|payment|cost)/gi, '')
    .trim();

  // Clean up description
  description = description.replace(/\s+/g, ' ').trim();
  if (!description || description.length < 2) {
    description = transactionType === 'expense' ? 'Expense' : 'Income';
  }

  // Capitalize first letter
  description = description.charAt(0).toUpperCase() + description.slice(1);

  return {
    success: true,
    type: 'transaction',
    data: {
      transaction_type: transactionType,
      amount: amount,
      description: description,
      transaction_date: new Date().toISOString().split('T')[0],
      payment_method: 'Cash',
      payment_status: 'completed',
    },
    display: {
      action: 'Add Transaction',
      type: transactionType === 'expense' ? 'Expense' : 'Income',
      amount: `₹${amount.toLocaleString('en-IN')}`,
      description: description,
    },
  };
};

// Parse transaction commands like "Add expense of ₹5000 for fuel"
const parseTransactionCommand = (command) => {
  // More flexible patterns to handle variations in speech
  const patterns = [
    // Pattern 1: "Add expense of ₹5000 for fuel" or "Add an expense of ₹5000 for fuel"
    /(?:add|record|log|create|enter|new)?\s*(?:an?\s+)?(expense|income|spend|spent|received|earned|sale|payment|cost)\s*(?:of|for|worth|amounting to)?\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:for|from|to|on|for the)?\s*(.*)/i,
    // Pattern 2: "Expense ₹5000 for fuel" or "Income ₹10000 from sales"
    /(?:expense|income|spend|spent|received|earned|sale)\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:for|from|to|on)?\s*(.*)/i,
    // Pattern 3: "₹5000 expense for fuel" or "₹10000 income from sales"
    /[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:expense|income|spend|spent|received|earned|sale)\s*(?:for|from|to|on)?\s*(.*)/i,
    // Pattern 4: "Spent ₹5000 on fuel" or "Paid ₹1000 for rent"
    /(?:spent|paid|bought|purchased)\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:on|for|to)?\s*(.*)/i,
    // Pattern 5: "Received ₹10000 from customer" or "Earned ₹5000 from sales"
    /(?:received|earned|got|made)\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:from|for|on)?\s*(.*)/i,
  ];

  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) {
      let typeKeyword = '';
      let amountStr = '';
      let description = '';

      // Handle different pattern structures
      if (match[1] && match[2] && match[3] !== undefined) {
        // Pattern 1: type, amount, description
        typeKeyword = match[1] || '';
        amountStr = match[2] || '';
        description = match[3] || '';
      } else if (match[1] && match[2] !== undefined && !match[3]) {
        // Pattern 2: type keyword might be in match[1] or we need to extract from command
        // Check if match[1] is actually the amount (for patterns where amount comes first)
        const potentialAmount = match[1];
        if (/^[\d,]+(?:\.\d{1,2})?$/.test(potentialAmount.replace(/[₹rsinr\s]/gi, ''))) {
          amountStr = potentialAmount;
          description = match[2] || '';
          // Extract type from command
          typeKeyword = extractTypeFromCommand(command);
        } else {
          typeKeyword = match[1] || '';
          amountStr = match[2] || '';
          description = match[3] || '';
        }
      } else {
        continue;
      }

      // Determine transaction type
      const typeKeywords = {
        expense: ['expense', 'spend', 'spent', 'paid', 'cost', 'buy', 'purchase', 'bought', 'fuel', 'food', 'rent', 'salary', 'bill', 'payment'],
        income: ['income', 'received', 'earned', 'sale', 'sold', 'revenue', 'profit', 'got', 'made'],
      };

      let transactionType = null;
      for (const [type, keywords] of Object.entries(typeKeywords)) {
        if (keywords.some(kw => typeKeyword.includes(kw) || command.includes(kw))) {
          transactionType = type;
          break;
        }
      }

      // If no type found, check for spending keywords
      if (!transactionType) {
        const spendKeywords = ['expense', 'spend', 'spent', 'paid', 'cost', 'buy', 'purchase', 'bought', 'fuel', 'food', 'rent', 'salary', 'bill', 'payment'];
        const incomeKeywords = ['income', 'received', 'earned', 'sale', 'sold', 'revenue', 'profit', 'got', 'made'];
        
        if (spendKeywords.some(kw => command.includes(kw))) {
          transactionType = 'expense';
        } else if (incomeKeywords.some(kw => command.includes(kw))) {
          transactionType = 'income';
        } else {
          transactionType = 'expense'; // Default to expense
        }
      }

      // Parse amount
      const amount = parseAmount(amountStr);
      if (amount === null) {
        // Try to find amount anywhere in the command
        const amountMatch = command.match(/[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)/i);
        if (amountMatch) {
          const altAmount = parseAmount(amountMatch[1]);
          if (altAmount !== null) {
            return {
              success: true,
              type: 'transaction',
              data: {
                transaction_type: transactionType,
                amount: altAmount,
                description: cleanDescription(description) || (transactionType === 'expense' ? 'Expense' : 'Income'),
                transaction_date: new Date().toISOString().split('T')[0],
                payment_method: 'Cash',
                payment_status: 'completed',
              },
              display: {
                action: 'Add Transaction',
                type: transactionType === 'expense' ? 'Expense' : 'Income',
                amount: `₹${altAmount.toLocaleString('en-IN')}`,
                description: cleanDescription(description) || (transactionType === 'expense' ? 'Expense' : 'Income'),
              },
            };
          }
        }
        return {
          success: false,
          error: 'Could not parse the amount. Please include a valid amount like ₹5000',
        };
      }

      // Clean description
      description = cleanDescription(description);
      if (!description) {
        description = transactionType === 'expense' ? 'Expense' : 'Income';
      }

      return {
        success: true,
        type: 'transaction',
        data: {
          transaction_type: transactionType,
          amount: amount,
          description: description,
          transaction_date: new Date().toISOString().split('T')[0],
          payment_method: 'Cash',
          payment_status: 'completed',
        },
        display: {
          action: 'Add Transaction',
          type: transactionType === 'expense' ? 'Expense' : 'Income',
          amount: `₹${amount.toLocaleString('en-IN')}`,
          description: description,
        },
      };
    }
  }

  return { success: false };
};

// Helper function to extract transaction type from command
const extractTypeFromCommand = (command) => {
  const expenseKeywords = ['expense', 'spend', 'spent', 'paid', 'cost', 'buy', 'purchase', 'bought', 'fuel', 'food', 'rent', 'salary', 'bill', 'payment'];
  const incomeKeywords = ['income', 'received', 'earned', 'sale', 'sold', 'revenue', 'profit', 'got', 'made'];
  
  if (expenseKeywords.some(kw => command.includes(kw))) {
    return 'expense';
  }
  if (incomeKeywords.some(kw => command.includes(kw))) {
    return 'income';
  }
  return 'expense'; // Default
};

// Parse invoice commands like "Create invoice for ₹10000"
const parseInvoiceCommand = (command) => {
  const patterns = [
    // Pattern 1: "Create invoice for ₹10000" or "Add invoice ₹5000 for customer John"
    /(?:create|add|new|generate|make)\s+(?:an?\s+)?invoice\s*(?:for|of|worth|amounting to)?\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:for|to|from)?\s*(.*)/i,
    // Pattern 2: "Invoice ₹10000 for customer" or "Invoice for ₹10000"
    /invoice\s*(?:for|of)?\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:for|to|from)?\s*(.*)/i,
    // Pattern 3: "₹10000 invoice" or "Bill ₹5000"
    /[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:invoice|bill)\s*(?:for|to|from)?\s*(.*)/i,
  ];

  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) {
      const amountStr = match[1];
      const customerName = cleanDescription(match[2]) || 'Customer';

      const amount = parseAmount(amountStr);
      if (amount === null) {
        return {
          success: false,
          error: 'Could not parse the invoice amount. Please include a valid amount like ₹10000',
        };
      }

      const invoiceNumber = generateInvoiceNumber();
      const today = new Date();
      const dueDate = new Date(today);
      dueDate.setDate(dueDate.getDate() + 30);

      return {
        success: true,
        type: 'receivable',
        data: {
          invoice_number: invoiceNumber,
          invoice_date: today.toISOString().split('T')[0],
          due_date: dueDate.toISOString().split('T')[0],
          total_amount: amount,
          customer_name: customerName,
          description: `Invoice for ${customerName}`,
        },
        display: {
          action: 'Create Invoice',
          amount: `₹${amount.toLocaleString('en-IN')}`,
          customer: customerName,
          invoice_number: invoiceNumber,
        },
      };
    }
  }

  return { success: false };
};

// Parse receivable commands like "Add receivable of ₹2000 from ABC Corp"
const parseReceivableCommand = (command) => {
  const patterns = [
    // Pattern 1: "Add receivable of ₹2000 from ABC Corp"
    /(?:add|record|create|new)\s+(?:a\s+)?receivable\s*(?:of|for|worth)?\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:from|for|to)?\s*(.*)/i,
    // Pattern 2: "Receivable ₹2000 from customer"
    /receivable\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:from|for|to)?\s*(.*)/i,
    // Pattern 3: "₹2000 receivable from customer"
    /[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*receivable\s*(?:from|for|to)?\s*(.*)/i,
  ];

  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) {
      const amountStr = match[1];
      const customerName = cleanDescription(match[2]) || 'Customer';

      const amount = parseAmount(amountStr);
      if (amount === null) {
        return {
          success: false,
          error: 'Could not parse the receivable amount. Please include a valid amount like ₹2000',
        };
      }

      const invoiceNumber = generateInvoiceNumber();
      const today = new Date();

      return {
        success: true,
        type: 'receivable',
        data: {
          invoice_number: invoiceNumber,
          invoice_date: today.toISOString().split('T')[0],
          total_amount: amount,
          customer_name: customerName,
          description: `Receivable from ${customerName}`,
        },
        display: {
          action: 'Add Receivable',
          amount: `₹${amount.toLocaleString('en-IN')}`,
          customer: customerName,
        },
      };
    }
  }

  return { success: false };
};

// Parse payable commands like "Add payable of ₹3000 to Supplier XYZ"
const parsePayableCommand = (command) => {
  const patterns = [
    // Pattern 1: "Add payable of ₹3000 to Supplier XYZ"
    /(?:add|record|create|new)\s+(?:a\s+)?payable\s*(?:of|for|worth)?\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:to|for|from)?\s*(.*)/i,
    // Pattern 2: "Payable ₹3000 to supplier"
    /payable\s*[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*(?:to|for|from)?\s*(.*)/i,
    // Pattern 3: "₹3000 payable to supplier"
    /[₹rsinr]*\s*([\d,]+(?:\.\d{1,2})?)\s*payable\s*(?:to|for|from)?\s*(.*)/i,
  ];

  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) {
      const amountStr = match[1];
      const supplierName = cleanDescription(match[2]) || 'Supplier';

      const amount = parseAmount(amountStr);
      if (amount === null) {
        return {
          success: false,
          error: 'Could not parse the payable amount. Please include a valid amount like ₹3000',
        };
      }

      const today = new Date();
      const dueDate = new Date(today);
      dueDate.setDate(dueDate.getDate() + 30);

      return {
        success: true,
        type: 'payable',
        data: {
          reference: `PAY-${Date.now()}`,
          description: `Payable to ${supplierName}`,
          amount: amount,
          due_date: dueDate.toISOString().split('T')[0],
          supplier_name: supplierName,
        },
        display: {
          action: 'Add Payable',
          amount: `₹${amount.toLocaleString('en-IN')}`,
          supplier: supplierName,
        },
      };
    }
  }

  return { success: false };
};

// Parse amount from string (handles ₹, Rs, INR, commas, decimals)
const parseAmount = (amountStr) => {
  if (!amountStr) return null;

  // Remove currency symbols and spaces
  let cleaned = amountStr.replace(/[₹rsinr\s]/gi, '');

  // Remove commas
  cleaned = cleaned.replace(/,/g, '');

  // Parse as float
  const amount = parseFloat(cleaned);

  if (isNaN(amount) || amount <= 0) {
    return null;
  }

  return Math.round(amount * 100) / 100; // Round to 2 decimal places
};

// Clean and format description
const cleanDescription = (desc) => {
  if (!desc) return '';

  // Remove leading/trailing whitespace and special characters
  let cleaned = desc.trim().replace(/^[\s.,;:!?]+|[\s.,;:!?]+$/g, '');

  // Capitalize first letter
  if (cleaned) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // Limit length
  if (cleaned.length > 100) {
    cleaned = cleaned.substring(0, 100);
  }

  return cleaned;
};

// Generate unique invoice number
const generateInvoiceNumber = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${year}${month}${day}-${random}`;
};

// Helper function to check if command is supported
export const isVoiceCommandSupported = () => {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
};
