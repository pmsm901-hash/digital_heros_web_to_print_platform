
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Menu,
    X,
    ArrowUpRight,
    ShoppingCart,
    UserCircle,
    ChevronDown,
    LayoutDashboard,
    Package,
    LogOut
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
    const router = useRouter();

    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        supabase.auth.getSession().then(({ data, error }) => {
            if (!error) {
                setUser(data.session?.user ?? null);
            }
        });

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const closeMenu = () => {
        setMenuOpen(false);
        setProfileOpen(false);
    };

    const handleLogout = async () => {
        setLoggingOut(true);

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            setUser(null);
            closeMenu();
            router.push("/");
            router.refresh();

        } catch (error) {
            console.error("Logout error:", error);
            alert(error.message || "Unable to logout.");

        } finally {
            setLoggingOut(false);
        }
    };

    const userName =
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split("@")[0] ||
        "My Account";

    return (
        <header className="navbar">
            <div className="container nav-container">

                {/* Website logo */}
                <Link href="/" className="logo" onClick={closeMenu}>
                    <span className="logo-symbol">D</span>
                    <span>
                        DIGITAL<span className="logo-highlight">HEROES</span>
                        <small>PRINT. CREATE. INSPIRE.</small>
                    </span>
                </Link>

                {/* Desktop navigation */}
                <nav className="desktop-nav">
                    <Link href="/">Home</Link>
                    <Link href="/products">Products</Link>
                    <Link href="/#work">Our Work</Link>
                    <Link href="/#about">About</Link>
                </nav>

                {/* Desktop actions */}
                <div className="nav-actions">

                    <Link
                        href="/cart"
                        className="cart-icon-link"
                        aria-label="Shopping Cart"
                        title="Shopping Cart"
                    >
                        <ShoppingCart size={22} />
                    </Link>

                    {user ? (
                        <div className="profile-container">

                            <button
                                className={`profile-trigger ${profileOpen ? "active" : ""}`}
                                onClick={() => setProfileOpen(!profileOpen)}
                                aria-expanded={profileOpen}
                                aria-label="Open account menu"
                            >
                                <UserCircle size={25} />
                                <span>{userName}</span>
                                <ChevronDown
                                    size={16}
                                    className={profileOpen ? "chevron-rotate" : ""}
                                />
                            </button>

                            {profileOpen && (
                                <div className="profile-dropdown">

                                    <div className="profile-dropdown-header">
                                        <UserCircle size={35} />
                                        <div>
                                            <strong>{userName}</strong>
                                            <small>{user.email}</small>
                                        </div>
                                    </div>

                                    <div className="profile-dropdown-divider" />

                                    <Link
                                        href="/dashboard"
                                        onClick={closeMenu}
                                    >
                                        <LayoutDashboard size={18} />
                                        Dashboard
                                    </Link>

                                    <Link
                                        href="/my-orders"
                                        onClick={closeMenu}
                                    >
                                        <Package size={18} />
                                        My Orders
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        disabled={loggingOut}
                                        className="logout-btn"
                                    >
                                        <LogOut size={18} />
                                        {loggingOut ? "Logging out..." : "Logout"}
                                    </button>

                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link href="/login" className="login-link">
                                Login
                            </Link>

                            <Link href="/products" className="nav-cta">
                                Get Started
                                <ArrowUpRight size={17} />
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile menu button */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile navigation */}
            {menuOpen && (
                <nav className="mobile-nav">

                    <Link href="/" onClick={closeMenu}>Home</Link>
                    <Link href="/products" onClick={closeMenu}>Products</Link>
                    <Link href="/#work" onClick={closeMenu}>Our Work</Link>
                    <Link href="/#about" onClick={closeMenu}>About</Link>

                    <Link href="/cart" onClick={closeMenu}>
                        <ShoppingCart size={19} />
                        Cart
                    </Link>

                    {user ? (
                        <>
                            <div className="mobile-profile-heading">
                                <UserCircle size={25} />
                                <div>
                                    <strong>{userName}</strong>
                                    <small>{user.email}</small>
                                </div>
                            </div>

                            <Link href="/dashboard" onClick={closeMenu}>
                                <LayoutDashboard size={19} />
                                Dashboard
                            </Link>

                            <Link href="/my-orders" onClick={closeMenu}>
                                <Package size={19} />
                                My Orders
                            </Link>

                            <button
                                className="mobile-logout-btn"
                                onClick={handleLogout}
                                disabled={loggingOut}
                            >
                                <LogOut size={19} />
                                {loggingOut ? "Logging out..." : "Logout"}
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" onClick={closeMenu}>
                                Login
                            </Link>

                            <Link href="/products" onClick={closeMenu}>
                                Get Started
                            </Link>
                        </>
                    )}

                </nav>
            )}
        </header>
    );
}
