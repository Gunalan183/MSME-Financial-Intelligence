import { Mic, MicOff } from 'lucide-react';
import { isVoiceCommandSupported } from '../../services/voiceParser';

export default function VoiceCommandButton({ onClick, isListening = false, disabled = false }) {
  const isSupported = isVoiceCommandSupported();

  if (!isSupported) {
    return null; // Don't show button if not supported
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative p-2 rounded-lg transition-all duration-200 ${
        isListening
          ? 'bg-red-500 text-white animate-pulse'
          : 'text-app-muted hover:bg-app-bg hover:text-app-text'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      title={isListening ? 'Stop listening' : 'Voice command'}
    >
      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
      {isListening && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
      )}
    </button>
  );
}
