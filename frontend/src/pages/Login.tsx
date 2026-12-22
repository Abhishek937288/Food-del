import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginPopup from "../components/LoginPopup";

const Login = () => {
  const navigate = useNavigate();
  const [showlogin, setShowlogin] = useState(true);

  const handleSuccess = () => {
    navigate("/");
  };

  const handleClose = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-soft">
      {showlogin && (
        <LoginPopup
          setShowlogin={setShowlogin}
          onSuccess={handleSuccess}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default Login;
