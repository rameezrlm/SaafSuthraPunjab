import React, { createContext, useContext, useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from '../components/ui/Modal.jsx';
import { AlertTriangle } from 'lucide-react';

const ConfirmContext = createContext(null);

export const useConfirm = () => {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context;
};

export const ConfirmProvider = ({ children }) => {
  const [modalState, setModalState] = useState({
    open: false,
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    onConfirm: null,
    onCancel: null,
    confirmText: 'Delete',
    cancelText: 'Cancel',
    type: 'danger', // 'danger' | 'warning' | 'info'
  });

  const confirm = (options) => {
    return new Promise((resolve) => {
      setModalState({
        open: true,
        title: options.title || 'Confirm Action',
        message: options.message || 'Are you sure?',
        confirmText: options.confirmText || 'Delete',
        cancelText: options.cancelText || 'Cancel',
        type: options.type || 'danger',
        onConfirm: () => {
          setModalState((prev) => ({ ...prev, open: false }));
          resolve(true);
        },
        onCancel: () => {
          setModalState((prev) => ({ ...prev, open: false }));
          resolve(false);
        },
      });
    });
  };

  const footer = (
    <div className="flex justify-end gap-3">
      <button
        type="button"
        onClick={modalState.onCancel}
        className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-sm font-bold text-slate-600 cursor-pointer"
      >
        {modalState.cancelText}
      </button>
      <button
        type="button"
        onClick={modalState.onConfirm}
        className={`px-4 py-2 rounded-xl text-white transition text-sm font-bold cursor-pointer shadow-sm ${
          modalState.type === 'danger'
            ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'
            : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'
        }`}
      >
        {modalState.confirmText}
      </button>
    </div>
  );

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <Modal
        open={modalState.open}
        title={
          <div className="flex items-center gap-2 text-slate-800">
            {modalState.type === 'danger' && (
              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 animate-pulse" />
            )}
            <span className="font-extrabold text-[16px] text-slate-900">{modalState.title}</span>
          </div>
        }
        onClose={modalState.onCancel}
        footer={footer}
        size="sm"
      >
        <p className="text-[14px] font-medium text-slate-600 leading-relaxed">
          {modalState.message}
        </p>
      </Modal>
    </ConfirmContext.Provider>
  );
};

ConfirmProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
