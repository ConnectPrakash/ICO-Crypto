import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../src/context/AuthContext";

const ProductedRoute = () =>{
    const {token} = useAuth();

    if(!token){
        return <Navigate to="/login" replace/>;
    }
    return <Outlet/>
}

export default ProductedRoute;