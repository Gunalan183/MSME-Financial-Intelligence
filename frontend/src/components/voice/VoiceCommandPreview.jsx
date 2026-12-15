import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function VoiceCommandPreview({ parsed, error, onConfirm, onCancel, isProcessing = false }) {
  if (error) {
    return (
      <div className="voice-preview-error">
        <AlertCircle size={20} className="text-red-500" />
        <div className="flex-1">
          <p className="text-sm font-medium text-red-700">Error</p>
          <p className="text-xs text-red-600 mt-1">{error}</p>
        </div>
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-800"
        >
          Close
        </button>
      </div>
    );
  }

  if (!parsed || !parsed.success) {
    return null;
  }

  const { display } = parsed;

  return (
    <div className="voice-preview-card">
      <div className="flex items-start gap-3 mb-4">
        <CheckCircle size={24} className="text-green-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-900">{display.action}</h3>
          <p className="text-xs text-gray-500 mt-1">Review the details before confirming</p>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {display.type && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Type:</span>
            <span className="font-medium text-gray-900">{display.type}</span>
          </div>
        )}
        {display.amount && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Amount:</span>
            <span className="font-bold text-gray-900">{display.amount}</span>
          </div>
        )}
        {display.description && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Description:</span>
            <span className="font-medium text-gray-900">{display.description}</span>
          </div>
        )}
        {display.customer && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Customer:</span>
            <span className="font-medium text-gray-900">{display.customer}</span>
          </div>
        )}
        {display.supplier && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Supplier:</span>
            <span className="font-medium text-gray-900">{display.supplier}</span>
          </div>
        )}
        {display.invoice_number && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Invoice #:</span>
            <span className="font-medium text-gray-900">{display.invoice_number}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onConfirm}
          disabled={isProcessing}
          className="flex-1 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Processing...' : 'Confirm'}
        </button>
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
