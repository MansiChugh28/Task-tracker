import { createContext, useContext } from "react";

const DialogContext = createContext({ onOpenChange: () => {} });

export const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null;
  return (
    <DialogContext.Provider value={{ onOpenChange }}>
      <div className="fixed inset-0 z-50">{children}</div>
    </DialogContext.Provider>
  );
};

export const DialogContent = ({ className = "", children }) => {
  const { onOpenChange } = useContext(DialogContext);
  return (
    <div className="fixed inset-0">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => onOpenChange(false)}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={`w-full max-w-md rounded-lg bg-white dark:bg-gray-800 shadow-lg ${className}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export const DialogHeader = ({ className = "", children }) => (
  <div className={`px-6 pt-6 ${className}`}>{children}</div>
);

export const DialogFooter = ({ className = "", children }) => (
  <div className={`px-6 pb-6 pt-4 flex justify-end gap-3 ${className}`}>
    {children}
  </div>
);

export const DialogTitle = ({ className = "", children }) => (
  <h2
    className={`text-xl font-semibold text-gray-900 dark:text-white ${className}`}
  >
    {children}
  </h2>
);

export const DialogDescription = ({ className = "", children }) => (
  <p className={`text-sm text-gray-500 dark:text-gray-400 ${className}`}>
    {children}
  </p>
);

export const DialogClose = ({ children, className = "", asChild = false }) => {
  const { onOpenChange } = useContext(DialogContext);
  const props = {
    onClick: () => onOpenChange(false),
    className,
  };
  if (asChild && children) {
    return children(props);
  }
  return (
    <button {...props} type="button">
      {children || "Close"}
    </button>
  );
};
