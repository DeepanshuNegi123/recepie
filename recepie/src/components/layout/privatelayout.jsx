import { Outlet } from "react-router-dom";
import Navbar from "../Common/navbar";

function PrivateLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-50">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  );
}

export default PrivateLayout;