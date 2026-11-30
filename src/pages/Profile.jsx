import { useAuth } from "../context/useAuth";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FavoriteList from "../components/FavoriteList";
import ProfileEditor from "../components/ProfileEditor";
import ChangePassword from "../components/ChangePassword";

function Profile() {
    const { user } = useAuth();

    return (
        <>
        <Header />
        <main className="profile-page profile-with-favorites">
            <div className="profile-card">
                {user && <ProfileEditor key={user.id} user={user} />}
                {user && <ChangePassword key={`password:${user.id}`} />}

                <Link to="/" className="btn-primary">
                    Về trang chủ
                </Link>
            </div>
            {user && <FavoriteList key={user.id} />}
        </main>
        <Footer />
        </>
    );
}

export default Profile;
