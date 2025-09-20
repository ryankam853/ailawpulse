import { useState, useCallback } from 'react';

interface UseModalState {
  isOpen: boolean;
  data?: any;
}

interface UseModalReturn {
  isOpen: boolean;
  data: any;
  open: (data?: any) => void;
  close: () => void;
  toggle: () => void;
  reset: () => void;
  setData: (data: any) => void;
}

export function useModal(initialData?: any): UseModalReturn {
  const [state, setState] = useState<UseModalState>({
    isOpen: false,
    data: initialData,
  });

  const open = useCallback((data?: any) => {
    setState({
      isOpen: true,
      data: data !== undefined ? data : state.data,
    });
  }, [state.data]);

  const close = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpen: false,
    }));
  }, []);

  const toggle = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpen: !prev.isOpen,
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      isOpen: false,
      data: initialData,
    });
  }, [initialData]);

  const setData = useCallback((data: any) => {
    setState(prev => ({
      ...prev,
      data,
    }));
  }, []);

  return {
    isOpen: state.isOpen,
    data: state.data,
    open,
    close,
    toggle,
    reset,
    setData,
  };
}
