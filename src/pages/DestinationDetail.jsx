import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FavoriteButton from "../components/FavoriteButton";
import DestinationReviews from "../components/DestinationReviews";
import api from "../services/api";
import { useAsyncResource } from "../hooks/useAsyncResource";
import "./DestinationDetail.css";

function DestinationImage({ image, name }) {
    const [failed, setFailed] = useState(false);
    return (
        <figure className="detail-cover">
            {image && !failed ? (
                <img src={image} alt={name} onError={() => setFailed(true)} />
            ) : (
                <div className="detail-cover-placeholder">
                    <span>KHÁM PHÁ VIỆT NAM</span>
                    <p>{name}</p>
                </div>
            )}
        </figure>
    );
}

function DestinationDetail() {
    const { slug } = useParams();
    const loader = useCallback(async (signal) => {
        try {
            const response = await api.get(`/destinations/${encodeURIComponent(slug)}`, { signal });
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) return { notFound: true };
            throw error;
        }
    }, [slug]);
    const { data: destination, loading, error, reload } = useAsyncResource(loader, null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    useEffect(() => {
        const previous = document.title;
        if (destination?.name) document.title = `${destination.name} | Du Lịch Việt Nam`;
        return () => { document.title = previous; };
    }, [destination?.name]);

    return (
        <>
            <Header />
            <main className="destination-detail">
                <nav className="detail-breadcrumb" aria-label="Đường dẫn điều hướng">
                    <Link to="/">Trang chủ</Link>
                    <span aria-hidden="true">/</span>
                    <a href="/#destinations">Địa điểm</a>
                    {destination?.name && <><span aria-hidden="true">/</span><span>{destination.name}</span></>}
                </nav>

                {loading ? (
                    <section className="detail-state" role="status" aria-live="polite">
                        <p>Đang tải thông tin địa điểm...</p>
                    </section>
                ) : error ? (
                    <section className="detail-state" role="alert">
                        <h1>Chưa thể tải địa điểm</h1>
                        <p>{error}</p>
                        <button className="btn-primary" onClick={() => reload()}>Thử lại</button>
                    </section>
                ) : !destination || destination.notFound ? (
                    <section className="detail-state">
                        <h1>Không tìm thấy địa điểm</h1>
                        <p>Địa điểm không tồn tại hoặc hiện chưa được hiển thị.</p>
                        <Link className="btn-primary" to="/">Về trang chủ</Link>
                    </section>
                ) : (
                    <>
                        <header className="detail-heading">
                            <span className="detail-eyebrow">KHÁM PHÁ VẺ ĐẸP VIỆT NAM</span>
                            <h1>{destination.name}</h1>
                            <div className="detail-tags">
                                <span>📍 {destination.province.name}</span>
                                <span>
                                    <Link to={`/categories/${encodeURIComponent(destination.category.slug)}`}>
                                        {destination.category.name}
                                    </Link>
                                </span>
                                {destination.is_featured && <span>✦ Điểm đến nổi bật</span>}
                            </div>
                            {destination.description && <p className="detail-summary">{destination.description}</p>}
                            <FavoriteButton destinationId={destination.id} />
                        </header>

                        <DestinationImage key={destination.slug} image={destination.image} name={destination.name} />

                        <div className="detail-layout">
                            <article className="detail-content">
                                <h2>Giới thiệu về {destination.name}</h2>
                                <div className="detail-body">
                                    {destination.content || "Thông tin chi tiết về địa điểm đang được cập nhật."}
                                </div>
                                <a className="detail-back-link" href="/#destinations">← Khám phá các địa điểm khác</a>
                            </article>

                            <aside className="detail-facts" aria-label="Thông tin địa điểm">
                                <h2>Thông tin điểm đến</h2>
                                <dl>
                                    <div><dt>Tỉnh / Thành phố</dt><dd>{destination.province.name}</dd></div>
                                    <div>
                                        <dt>Loại hình du lịch</dt>
                                        <dd>
                                            <Link to={`/categories/${encodeURIComponent(destination.category.slug)}`}>
                                                {destination.category.name}
                                            </Link>
                                        </dd>
                                    </div>
                                    {destination.address && <div><dt>Địa chỉ</dt><dd>{destination.address}</dd></div>}
                                </dl>
                                <p>Mỗi điểm đến là một câu chuyện. Tiếp tục khám phá vẻ đẹp Việt Nam cùng chúng tôi.</p>
                                <Link className="btn-primary" to="/">Khám phá Việt Nam →</Link>
                            </aside>
                        </div>
                        <DestinationReviews key={destination.id} destinationId={destination.id} />
                    </>
                )}
            </main>
            <Footer />
        </>
    );
}

export default DestinationDetail;
