import { transactions, receivables, payables } from './data';
import { parseVoiceCommand } from './voiceParser';

// Execute a parsed voice command
export const executeVoiceCommand = async (parsedCommand) => {
  if (!parsedCommand || !parsedCommand.success) {
    throw new Error(parsedCommand?.error || 'Invalid command');
  }

  const { type, data } = parsedCommand;

  try {
    switch (type) {
      case 'transaction':
        return await executeTransaction(data);
      case 'receivable':
        return await executeReceivable(data);
      case 'payable':
        return await executePayable(data);
      default:
        throw new Error(`Unknown command type: ${type}`);
    }
  } catch (error) {
    console.error('Voice command execution error:', error);
    throw new Error(error.response?.data?.detail || error.message || 'Failed to execute command');
  }
};

// Execute transaction command
const executeTransaction = async (data) => {
  const transactionData = {
    transaction_date: data.transaction_date,
    transaction_type: data.transaction_type,
    description: data.description,
    amount: data.amount,
    payment_method: data.payment_method,
    payment_status: data.payment_status,
  };

  const result = await transactions.create(transactionData);
  return {
    success: true,
    type: 'transaction',
    data: result,
    message: `${data.transaction_type === 'expense' ? 'Expense' : 'Income'} of ₹${data.amount.toLocaleString('en-IN')} added successfully`,
  };
};

// Execute receivable/invoice command
const executeReceivable = async (data) => {
  const receivableData = {
    invoice_number: data.invoice_number,
    invoice_date: data.invoice_date,
    due_date: data.due_date,
    total_amount: data.total_amount,
    customer_name: data.customer_name,
    description: data.description,
  };

  const result = await receivables.create(receivableData);
  return {
    success: true,
    type: 'receivable',
    data: result,
    message: `Invoice ${data.invoice_number} created successfully for ₹${data.total_amount.toLocaleString('en-IN')}`,
  };
};

// Execute payable command
const executePayable = async (data) => {
  const payableData = {
    reference: data.reference,
    description: data.description,
    amount: data.amount,
    due_date: data.due_date,
    supplier_name: data.supplier_name,
  };

  const result = await payables.create(payableData);
  return {
    success: true,
    type: 'payable',
    data: result,
    message: `Payable of ₹${data.amount.toLocaleString('en-IN')} added successfully`,
  };
};

// Parse and execute voice command in one step
export const processVoiceCommand = async (transcript) => {
  const parsed = parseVoiceCommand(transcript);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error,
      parsed: null,
    };
  }

  try {
    const result = await executeVoiceCommand(parsed);
    return {
      success: true,
      parsed,
      result,
      message: result.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      parsed,
    };
  }
};

// Get supported command examples
export const getCommandExamples = () => {
  return [
    'Add expense of ₹5000 for fuel',
    'Expense ₹5000 for food',
    'Spent ₹1000 on rent',
    'Record income of ₹10000 from sales',
    'Received ₹5000 from customer',
    'Create invoice for ₹10000',
    'Invoice ₹5000 for John',
    'Add receivable of ₹2000 from ABC Corp',
    'Add payable of ₹3000 to Supplier XYZ',
  ];
};
