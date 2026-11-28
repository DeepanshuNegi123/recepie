import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Home from "./pages/Recepie/home";
import LandingPage from "./pages/globalfront/landing";
import SearchEngine from "./pages/globalfront/search";
import OrganicwillShop from "./pages/globalfront/organicwill";
import EarthRevolution from "./pages/globalfront/earth";
import RecipePage from "./pages/Recepie/recipepage";
import CreateRecipe from "./pages/Recepie/createrecipe";
import MyKitchen from "./pages/Recepie/mykitchen";
import Favorites from "./pages/Recepie/favourites";
import Register from "./pages/Auth/register";
import Login from "./pages/Auth/login";
import Profile from "./pages/Profile/profile";
import PrivateLayout from "./components/layout/privatelayout";
import GLOBALLAYOUT from "./components/layout/globallayout";
import Sidebar from "./pages/globalfront/sider";
import EditRecipe from "./pages/Recepie/editrecipe";

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-white">
        <Sidebar />

        <Routes>
          {/* Public Landing & Global Pages */}
          <Route element={<GLOBALLAYOUT />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/search" element={<SearchEngine />} />
            <Route path="/revolution" element={<EarthRevolution />} />
            <Route path="/organicwill" element={<OrganicwillShop />} />
          </Route>

          {/* Standalone Auth Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Application Layout with Navbar */}
          <Route element={<PrivateLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/recipes/:id" element={<RecipePage />} />
            <Route path="/create" element={<CreateRecipe />} />
            <Route path="/mykitchen" element={<MyKitchen />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/editrecipe/:id" element={<EditRecipe />} />
            <Route path="/recipes/:id/edit" element={<EditRecipe />} />
          </Route>
        </Routes>

        <Toaster position="top-right" />
      </div>
    </Router>
  );
}

export default App;
