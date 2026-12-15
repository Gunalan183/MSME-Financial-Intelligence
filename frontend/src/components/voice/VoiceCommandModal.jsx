import { useState, useEffect, useCallback } from 'react';
import { X, Mic, MicOff, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition';
import { parseVoiceCommand } from '../../services/voiceParser';
import { executeVoiceCommand, getCommandExamples } from '../../services/voiceCommands';
import VoiceCommandPreview from './VoiceCommandPreview';

export default function VoiceCommandModal({ isOpen, onClose, onSuccess }) {
  const [transcript, setTranscript] = useState('');
  const [parsedCommand, setParsedCommand] = useState(null);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showExamples, setShowExamples] = useState(false);

  const {
    isListening,
    isSupported,
    interimTranscript,
    error: recognitionError,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition({
    onResult: (finalTranscript) => {
      setTranscript((prev) => prev + finalTranscript);
    },
    onError: (errorMsg) => {
      setError(errorMsg);
    },
    continuous: true,
    interimResults: true,
    lang: 'en-IN',
  });

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setParsedCommand(null);
      setError('');
      setSuccessMessage('');
      setIsProcessing(false);
      resetTranscript();
    }
  }, [isOpen, resetTranscript]);

  // Handle recognition errors
  useEffect(() => {
    if (recognitionError) {
      setError(recognitionError);
    }
  }, [recognitionError]);

  const handleStartListening = useCallback(() => {
    setError('');
    setParsedCommand(null);
    setSuccessMessage('');
    startListening();
  }, [startListening]);

  const handleStopListening = useCallback(() => {
    stopListening();
  }, [stopListening]);

  const handleParseCommand = useCallback(() => {
    if (!transcript.trim()) {
      setError('Please speak a command first');
      return;
    }

    console.log('Parsing transcript:', transcript);
    setError('');
    const parsed = parseVoiceCommand(transcript);
    console.log('Parsed result:', parsed);
    setParsedCommand(parsed);

    if (!parsed.success) {
      setError(parsed.error);
    }
  }, [transcript]);

  const handleConfirm = useCallback(async () => {
    if (!parsedCommand || !parsedCommand.success) {
      setError('No valid command to execute');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const result = await executeVoiceCommand(parsedCommand);
      setSuccessMessage(result.message);
      setParsedCommand(null);
      setTranscript('');
      resetTranscript();

      // Call success callback to refresh data
      if (onSuccess) {
        onSuccess(result);
      }

      // Close modal after short delay
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to execute command');
    } finally {
      setIsProcessing(false);
    }
  }, [parsedCommand, onSuccess, onClose, resetTranscript]);

  const handleCancel = useCallback(() => {
    setParsedCommand(null);
    setError('');
    setTranscript('');
    resetTranscript();
  }, [resetTranscript]);

  const handleClose = useCallback(() => {
    stopListening();
    onClose();
  }, [stopListening, onClose]);

  if (!isOpen) return null;

  if (!isSupported) {
    return (
      <div className="voice-modal-overlay" onClick={handleClose}>
        <div className="voice-modal" onClick={(e) => e.stopPropagation()}>
          <div className="voice-modal-header">
            <h2 className="text-lg font-semibold text-gray-900">Voice Commands</h2>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
          <div className="voice-modal-body">
            <div className="voice-unsupported">
              <AlertCircle size={48} className="text-yellow-500 mx-auto mb-4" />
              <p className="text-sm text-gray-600 text-center">
                Voice commands are not supported in this browser. Please use Chrome or Edge for the best experience.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-modal-overlay" onClick={handleClose}>
      <div className="voice-modal" onClick={(e) => e.stopPropagation()}>
        <div className="voice-modal-header">
          <h2 className="text-lg font-semibold text-gray-900">Voice Commands</h2>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="voice-modal-body">
          {/* Success Message */}
          {successMessage && (
            <div className="voice-success-message">
              <CheckCircle size={20} className="text-green-500" />
              <p className="text-sm text-green-700 font-medium">{successMessage}</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="voice-error-message">
              <AlertCircle size={20} className="text-red-500" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Voice Input Section */}
          {!parsedCommand && !successMessage && (
            <>
              <div className="voice-input-section">
                <button
                  onClick={isListening ? handleStopListening : handleStartListening}
                  className={`voice-mic-button ${isListening ? 'listening' : ''}`}
                  disabled={isProcessing}
                >
                  {isListening ? <MicOff size={32} /> : <Mic size={32} />}
                </button>
                <p className="text-sm text-gray-600 mt-3">
                  {isListening ? 'Listening... Click to stop' : 'Click to start speaking'}
                </p>
              </div>

              {/* Manual Text Input Fallback */}
              <div className="voice-manual-input">
                <p className="text-xs text-gray-500 mb-2">Or type your command:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="e.g., Add expense of ₹5000 for fuel"
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isProcessing}
                  />
                  <button
                    onClick={handleParseCommand}
                    disabled={isProcessing || !transcript.trim()}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Parse
                  </button>
                </div>
              </div>

              {/* Transcription Display */}
              {(transcript || interimTranscript) && (
                <div className="voice-transcript">
                  <p className="text-xs text-gray-500 mb-1">You said:</p>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {transcript}
                    {interimTranscript && (
                      <span className="text-gray-400"> {interimTranscript}</span>
                    )}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              {transcript && (
                <div className="voice-actions">
                  <button
                    onClick={handleParseCommand}
                    disabled={isProcessing || !transcript.trim()}
                    className="voice-parse-button"
                  >
                    {isProcessing ? <Loader2 size={16} className="animate-spin" /> : 'Parse Command'}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={isProcessing}
                    className="voice-clear-button"
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* Command Examples */}
              <div className="voice-examples">
                <button
                  onClick={() => setShowExamples(!showExamples)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  {showExamples ? 'Hide examples' : 'Show examples'}
                </button>
                {showExamples && (
                  <div className="voice-examples-list">
                    {getCommandExamples().map((example, index) => (
                      <button
                        key={index}
                        onClick={() => setTranscript(example)}
                        className="voice-example-item"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Preview Section */}
          {parsedCommand && (
            <VoiceCommandPreview
              parsed={parsedCommand}
              error={error}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
              isProcessing={isProcessing}
            />
          )}
        </div>
      </div>
    </div>
  );
}
