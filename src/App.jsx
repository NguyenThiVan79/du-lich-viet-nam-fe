// /
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { useEffect } from "react";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";

import Home from "./pages/Home";
import DestinationDetail from "./pages/DestinationDetail";
import CategoryDetail from "./pages/CategoryDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DestinationManagement from "./pages/admin/DestinationManagement";
import CategoryManagement from "./pages/admin/CategoryManagement";
import UserManagement from "./pages/admin/UserManagement";
import Statistics from "./pages/admin/Statistics";
import ReviewManagement from "./pages/admin/ReviewManagement";

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p className="loading">Đang tải...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

function AdminRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p className="loading">Đang tải...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}


function AppContent() {
    const { loadUser } = useAuth();

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/destinations/:slug" element={<DestinationDetail />} />
            <Route path="/categories/:slug" element={<CategoryDetail />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin"
                element={
                    <AdminRoute>
                        <AdminDashboard />
                    </AdminRoute>
                }
            />
            <Route
                path="/admin/destinations"
                element={
                    <AdminRoute>
                        <DestinationManagement />
                    </AdminRoute>
                }
            />
            <Route
                path="/admin/categories"
                element={
                    <AdminRoute>
                        <CategoryManagement />
                    </AdminRoute>
                }
            />
            <Route
                path="/admin/users"
                element={
                    <AdminRoute>
                        <UserManagement />
                    </AdminRoute>
                }
            />
            <Route
                path="/admin/statistics"
                element={
                    <AdminRoute>
                        <Statistics />
                    </AdminRoute>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/admin/reviews" element={<AdminRoute><ReviewManagement /></AdminRoute>} />


        </Routes>
    );
}


function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppContent />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
