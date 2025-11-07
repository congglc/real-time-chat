import { useEffect } from "react";
import { useAuthStore } from "services/useAuthStore";

const MasterUserLayout = ({ children, ...props }) => {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  
  return (
    <div {...props}>
      <main>{children}</main>
    </div>
  );
};
export default MasterUserLayout;
