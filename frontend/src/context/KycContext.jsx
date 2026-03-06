import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const KycContext = createContext();

export function KYCProvider({ children }) {
  const { token, logout } = useAuth();
  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setKyc(null);
      return;
    }

    const kycData = async () => {
      try {
        setLoading(true);

        const res = await axios.get(
          "http://localhost:5000/api/kyc/getMyKyc",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setKyc(res.data);
      } catch (err) {
        if (err.response?.status === 401) {
          console.warn("Token expired → logging out");
          logout(); 
        } else {
          console.error("KYC error:", err);
        }
      } finally {
        setLoading(false); 
      }
    };

    kycData();
  }, [token, logout]);

  return (
    <KycContext.Provider value={{ kyc, loading }}>
      {children}
    </KycContext.Provider>
  );
}

export const useKYC = () => useContext(KycContext);
