
/*
  FOGGUARD AI - Authentication Service

  Current mode: Demo / Backend disconnected
  Future mode: AWS Cognito

  Real authentication is not enabled yet.
*/

export const AUTH_MODE = "demo";

export const loginUser = async () => {
  throw new Error(
    "Login is currently unavailable. AWS Cognito integration is pending."
  );
};

export const registerUser = async () => {
  throw new Error(
    "Registration is currently unavailable. AWS Cognito integration is pending."
  );
};

export const getCurrentUser = async () => {
  return { user: null };
};

export const logoutUser = async () => {
  return { message: "Logged out from demo mode." };
};
