import { useState, useRef, useCallback, useEffect } from 'react';

export const useVoiceRecognition = ({
  onResult,
  onError,
  onEnd,
  continuous = false,
  interimResults = true,
  lang = 'en-IN',
} = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      setIsSupported(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.continuous = continuous;
      recognitionRef.current.interimResults = interimResults;
      recognitionRef.current.lang = lang;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setTranscript((prev) => prev + finalTranscript);
          onResult?.(finalTranscript);
        }

        setInterimTranscript(interimTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        const errorMessage = getErrorMessage(event.error);
        setError(errorMessage);
        setIsListening(false);
        onError?.(errorMessage);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
        onEnd?.();
      };
    } else {
      setIsSupported(false);
      setError('Speech recognition is not supported in this browser.');
    }
  }, [continuous, interimResults, lang, onResult, onError, onEnd]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError('Speech recognition is not initialized.');
      return;
    }

    try {
      setTranscript('');
      setInterimTranscript('');
      recognitionRef.current.start();
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  return {
    isListening,
    isSupported,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
};

const getErrorMessage = (errorCode) => {
  const errorMessages = {
    'not-allowed': 'Microphone access denied. Please allow microphone access to use voice commands.',
    'no-speech': 'No speech was detected. Please try again.',
    'audio-capture': 'No microphone was found. Please connect a microphone.',
    'network': 'Network error occurred. Please check your internet connection.',
    'service-not-allowed': 'Speech recognition service is not allowed.',
    'aborted': 'Speech recognition was aborted.',
  };

  return errorMessages[errorCode] || `Speech recognition error: ${errorCode}`;
};
