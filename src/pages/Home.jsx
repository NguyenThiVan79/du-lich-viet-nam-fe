
import { Link } from "react-router-dom";

import Header from "../components/Header";
import Footer from "../components/Footer";
import TravelImage from "../components/TravelImage";
import api from "../services/api";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useAuth } from "../context/useAuth";
import { useDestinationSearch } from "../hooks/useDestinationSearch";
import { DestinationFilters, DestinationResultSummary, DestinationPagination } from "../components/DestinationSearch";

async function loadHomeData(signal) {
    const [categories, provinces] = await Promise.all([
        api.get("/categories", { signal }),
        api.get("/provinces", { signal }),
    ]);
    return { categories: categories.data, provinces: provinces.data };
}

function Home() {
    const { user, loading: authLoading } = useAuth();
    const options = useAsyncResource(loadHomeData, { categories: [], provinces: [] });
    const { categories, provinces } = options.data;
    const explorer = useDestinationSearch();
    const { data: result, loading, error } = explorer;
    const destinations = result.items;
    return (
        <>
            <Header />

            <main>
                <section className="hero">
                    <div className="hero-content">
                        <span className="hero-label">
                            KHÁM PHÁ VẺ ĐẸP VIỆT NAM
                        </span>

                        <h1>
                            Mỗi hành trình
                            <br />
                            là một trải nghiệm
                        </h1>

                        <p>
                            Cùng khám phá những điểm đến tuyệt đẹp,
                            văn hóa đặc sắc và con người Việt Nam.
                        </p>

                        <a href="#destinations" className="hero-button">
                            Khám phá ngay →
                        </a>
                    </div>
                </section>

                <DestinationFilters key={explorer.query} filters={explorer.filters}
                    categories={categories} provinces={provinces} optionsLoading={options.loading}
                    onSearch={explorer.search} />
                {options.error && (
                    <p className="destination-options-error" role="alert">
                        Chưa thể tải danh mục và bộ lọc tỉnh thành. Bạn vẫn có thể tìm theo tên. {" "}
                        <button className="destination-clear" onClick={() => options.reload()}>Thử lại bộ lọc</button>
                    </p>
                )}

                <section className="section" id="categories">
                    <div className="section-heading">
                        <span>KHÁM PHÁ THEO SỞ THÍCH</span>
                        <h2>Danh mục du lịch</h2>
                    </div>

                    <div className="category-list">
                        {categories.map((category) => (
                            <Link className="category-card" key={category.id}
                                to={`/categories/${encodeURIComponent(category.slug)}`}>
                                <span>✦</span>
                                <h3>{category.name}</h3>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="section" id="destinations" aria-busy={loading} data-search-query={explorer.query}>
                    <div className="section-heading destination-result-heading">
                        <span>{explorer.filters.is_featured === "true" ? "ĐIỂM ĐẾN NỔI BẬT" : "KHÁM PHÁ ĐIỂM ĐẾN"}</span>
                        <h2>{explorer.filters.search ? "Kết quả tìm kiếm" : "Khám phá Việt Nam"}</h2>
                        <p>
                            {explorer.filters.search ? `Tìm theo “${explorer.filters.search}”`
                                : "Những địa điểm không thể bỏ lỡ trong hành trình của bạn."}
                        </p>
                    </div>
                    <DestinationResultSummary result={result} loading={loading} hasFilters={explorer.hasFilters}
                        onClear={explorer.clear} onPageSize={explorer.setPageSize} />

                    {loading ? (
                        <p>Đang tải địa điểm du lịch...</p>
                    ) : error ? (
                        <div className="destination-search-state" role="alert">
                            <p>{error}</p>
                            <button className="btn-primary" onClick={() => explorer.reload()}>Thử lại</button>
                        </div>
                    ) : destinations.length === 0 ? (
                        <div className="destination-search-state">
                            <p>Không tìm thấy địa điểm phù hợp. Hãy thử từ khóa khác hoặc thay đổi bộ lọc.</p>
                            {explorer.hasFilters && <button className="destination-clear" onClick={explorer.clear}>Xóa bộ lọc</button>}
                        </div>
                    ) : (
                        <>
                            <div className="destination-grid">
                                {destinations.map((place) => (
                                    <article
                                        className="destination-card"
                                        key={place.id}
                                    >
                                            <Link
                                                className="destination-image-link"
                                                to={`/destinations/${encodeURIComponent(place.slug)}`}
                                            >
                                                <TravelImage
                                                    src={place.image}
                                                    alt={place.name}
                                                    loading="lazy"
                                                />
                                            </Link>

                                        <div className="destination-info">
                                            <span>
                                                📍 {place.province?.name || place.address}
                                            </span>

                                            <h3>
                                                <Link to={`/destinations/${encodeURIComponent(place.slug)}`}>
                                                    {place.name}
                                                </Link>
                                            </h3>

                                            <p>
                                                {place.description ||
                                                    `Khám phá vẻ đẹp và trải nghiệm đặc sắc tại ${place.name}.`}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                            <DestinationPagination result={result} onPage={explorer.setPage} />
                        </>
                    )}
                </section>

                {!authLoading && !user && (
                    <section className="cta-section">
                        <h2>Bắt đầu hành trình của bạn</h2>

                        <p>
                            Đăng ký tài khoản để cùng khám phá
                            những điểm đến tuyệt vời.
                        </p>

                        <Link to="/register">
                            Tham gia ngay
                        </Link>
                    </section>
                )}
            </main>

            <Footer />
        </>
    );
}

export default Home;
