import toast from 'react-hot-toast';

/**
 * Utility function to safely display error messages
 * Handles both string errors and error objects
 */
export const getErrorMessage = (error) => {
  if (!error) return '';
  
  // If it's already a string, return it
  if (typeof error === 'string') return error;
  
  // If it's an Error object (has message and stack)
  if (error instanceof Error) {
    return error.message || 'An error occurred';
  }
  
  // If it's an object, try to extract the message
  if (typeof error === 'object') {
    // Try different common error message properties
    if (error.message) return String(error.message);
    if (error.error) return String(error.error);
    if (error.msg) return String(error.msg);
    if (error.detail) return String(error.detail);
    if (error.data && error.data.message) return String(error.data.message);
    if (error.response && error.response.data && error.response.data.message) {
      return String(error.response.data.message);
    }
    
    // If it's an array, join the messages
    if (Array.isArray(error)) {
      return error.map(e => getErrorMessage(e)).join(', ');
    }
    
    // As a last resort, stringify the object
    try {
      return JSON.stringify(error);
    } catch (e) {
      return 'An unknown error occurred';
    }
  }
  
  // If it's any other type, convert to string
  return String(error);
};

/**
 * Hook to safely handle error display in components
 */
export const useErrorMessage = (error) => {
  return getErrorMessage(error);
};

/**
 * Safe toast error function that handles objects properly
 */
export const toastError = (error) => {
  toast.error(getErrorMessage(error));
};

/**
 * Safe toast success function
 */
export const toastSuccess = (message) => {
  toast.success(String(message));
};

/**
 * Safe toast info function
 */
export const toastInfo = (message) => {
  toast(String(message));
};
