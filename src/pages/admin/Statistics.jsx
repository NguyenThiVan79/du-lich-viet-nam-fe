
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./DestinationManagement.css";

function Statistics() {
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStatistics = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/admin/statistics");
                setStatistics(response.data);
            } catch (err) {
                console.error("Lỗi tải thống kê:", err);
                setError(
                    err.response?.data?.detail ||
                    "Không thể tải dữ liệu thống kê. Vui lòng thử lại."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStatistics();
    }, []);

    const statisticGroups = [
        {
            key: "users",
            title: "Người dùng",
            description: "Thống kê tài khoản trong hệ thống",
            icon: "👥",
            color: "#008b96",
        },
        {
            key: "destinations",
            title: "Địa điểm du lịch",
            description: "Thống kê địa điểm du lịch",
            icon: "🏞️",
            color: "#2878c8",
        },
        {
            key: "categories",
            title: "Danh mục",
            description: "Thống kê danh mục du lịch",
            icon: "📂",
            color: "#e69a28",
        },
    ];

    return (
        <div className="destination-management">
            <header className="management-header">
                <h2>DU LỊCH VIỆT NAM</h2>

                <Link to="/admin" className="back-admin">
                    ← Quay lại quản trị
                </Link>
            </header>

            <main className="management-main">
                <div className="management-title">
                    <h1>Thống kê hệ thống</h1>
                    <p className="management-subtitle">
                        Tổng quan dữ liệu người dùng, địa điểm và danh mục.
                    </p>
                </div>

                {loading && (
                    <div className="management-loading">
                        Đang tải dữ liệu thống kê...
                    </div>
                )}

                {error && (
                    <div className="management-message">
                        {error}
                    </div>
                )}

                {!loading && !error && statistics && (
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                        gap: "24px",
                        marginTop: "30px"
                    }}>
                        {statisticGroups.map((group) => {
                            const data = statistics[group.key];

                            return (
                                <div
                                    key={group.key}
                                    style={{
                                        background: "#ffffff",
                                        borderRadius: "12px",
                                        padding: "24px",
                                        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
                                        borderTop: `4px solid ${group.color}`
                                    }}
                                >
                                    <div style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "12px"
                                    }}>
                                        <span style={{ fontSize: "32px" }}>
                                            {group.icon}
                                        </span>

                                        <div>
                                            <h3 style={{
                                                margin: 0,
                                                color: "#333"
                                            }}>
                                                {group.title}
                                            </h3>

                                            <p style={{
                                                margin: "6px 0 0",
                                                color: "#777",
                                                fontSize: "13px"
                                            }}>
                                                {group.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div style={{
                                        marginTop: "25px",
                                        padding: "18px",
                                        background: "#f5f7fa",
                                        borderRadius: "8px",
                                        textAlign: "center"
                                    }}>
                                        <p style={{
                                            margin: 0,
                                            color: "#666",
                                            fontSize: "14px"
                                        }}>
                                            Tổng số
                                        </p>

                                        <h2 style={{
                                            margin: "8px 0 0",
                                            color: group.color,
                                            fontSize: "36px"
                                        }}>
                                            {data?.total ?? 0}
                                        </h2>
                                    </div>

                                    <div style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        gap: "10px",
                                        marginTop: "20px"
                                    }}>
                                        <div>
                                            <p style={{
                                                margin: 0,
                                                color: "#777",
                                                fontSize: "13px"
                                            }}>
                                                Đang hoạt động
                                            </p>

                                            <strong style={{
                                                display: "block",
                                                marginTop: "8px",
                                                color: "#198754",
                                                fontSize: "22px"
                                            }}>
                                                {data?.active ?? 0}
                                            </strong>
                                        </div>

                                        <div style={{ textAlign: "right" }}>
                                            <p style={{
                                                margin: 0,
                                                color: "#777",
                                                fontSize: "13px"
                                            }}>
                                                Ngừng hoạt động
                                            </p>

                                            <strong style={{
                                                display: "block",
                                                marginTop: "8px",
                                                color: "#dc3545",
                                                fontSize: "22px"
                                            }}>
                                                {data?.inactive ?? 0}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Statistics;
