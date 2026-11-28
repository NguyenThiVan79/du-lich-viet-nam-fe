import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import api from "../services/api";
import { useAsyncResource } from "../hooks/useAsyncResource";
import "./CategoryDetail.css";
import { useDestinationSearch } from "../hooks/useDestinationSearch";
import { DestinationFilters, DestinationResultSummary, DestinationPagination } from "../components/DestinationSearch";

function CategoryCover({ image, name }) {
    const [failed, setFailed] = useState(false);
    return image && !failed ? (
        <img className="category-detail-cover" src={image} alt={name} onError={() => setFailed(true)} />
    ) : (
        <div className="category-detail-art" aria-hidden="true"><span>✦</span></div>
    );
}

function CategoryDestinationImage({ image, name }) {
    const [failed, setFailed] = useState(false);
    return image && !failed ? (
        <img src={image} alt={name} loading="lazy" onError={() => setFailed(true)} />
    ) : (
        <div className="category-destination-placeholder" aria-hidden="true">✦</div>
    );
}

async function loadProvinces(signal) {
    const response = await api.get("/provinces", { signal });
    return response.data;
}

function CategoryDestinations({ category }) {
    const explorer = useDestinationSearch(category.id);
    const provinces = useAsyncResource(loadProvinces, []);
    const { data: result, loading, error } = explorer;
    return (
        <section className="category-detail-destinations" aria-labelledby="category-destinations-title"
            aria-busy={loading} data-search-query={explorer.query}>
            <h2 id="category-destinations-title">Địa điểm thuộc danh mục</h2>
            <DestinationFilters key={explorer.query} fixedCategory filters={explorer.filters}
                provinces={provinces.data} optionsLoading={provinces.loading} onSearch={explorer.search} />
            {provinces.error && <p className="destination-options-error" role="alert">
                Chưa tải được bộ lọc tỉnh thành. {" "}
                <button className="destination-clear" onClick={() => provinces.reload()}>Thử lại</button>
            </p>}
            <DestinationResultSummary result={result} loading={loading} hasFilters={explorer.hasFilters}
                onClear={explorer.clear} onPageSize={explorer.setPageSize} />
            {loading ? <p>Đang tải địa điểm du lịch...</p> : error ? (
                <div className="destination-search-state" role="alert">
                    <p>{error}</p>
                    <button className="btn-primary" onClick={() => explorer.reload()}>Thử lại</button>
                </div>
            ) : result.items.length === 0 ? (
                <div className="category-detail-empty">
                    <p>{explorer.hasFilters ? "Không tìm thấy địa điểm phù hợp trong danh mục này."
                        : "Danh mục này hiện chưa có địa điểm đang hiển thị."}</p>
                    {explorer.hasFilters ? (
                        <button className="destination-clear" onClick={explorer.clear}>Xóa bộ lọc</button>
                    ) : <a className="btn-primary" href="/#categories">Khám phá danh mục khác</a>}
                </div>
            ) : (
                <>
                    <div className="destination-grid">
                        {result.items.map((place) => (
                            <article className="destination-card" key={place.id}>
                                <Link className="category-destination-link" to={`/destinations/${encodeURIComponent(place.slug)}`}>
                                    <CategoryDestinationImage key={place.image} image={place.image} name={place.name} />
                                    <div className="destination-info">
                                        <span>📍 {place.province.name}</span>
                                        <h3>{place.name}</h3>
                                        <p>{place.description || `Khám phá vẻ đẹp và trải nghiệm đặc sắc tại ${place.name}.`}</p>
                                        <span className="category-destination-more">Xem chi tiết →</span>
                                    </div>
                                </Link>
                            </article>
                        ))}
                    </div>
                    <DestinationPagination result={result} onPage={explorer.setPage} />
                </>
            )}
        </section>
    );
}

function CategoryDetail() {
    const { slug } = useParams();
    const loader = useCallback(async (signal) => {
        try {
            const response = await api.get(`/categories/${encodeURIComponent(slug)}`, { signal });
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) return { notFound: true };
            throw error;
        }
    }, [slug]);
    const { data: category, loading, error, reload } = useAsyncResource(loader, null);

    useEffect(() => { window.scrollTo(0, 0); }, [slug]);
    useEffect(() => {
        const previous = document.title;
        if (category?.name) document.title = `${category.name} | Du Lịch Việt Nam`;
        return () => { document.title = previous; };
    }, [category?.name]);

    return (
        <>
            <Header />
            <main className="category-detail">
                <nav className="category-detail-breadcrumb" aria-label="Đường dẫn điều hướng">
                    <Link to="/">Trang chủ</Link>
                    <span aria-hidden="true">/</span>
                    <a href="/#categories">Danh mục du lịch</a>
                    {category?.name && <><span aria-hidden="true">/</span><span>{category.name}</span></>}
                </nav>

                {loading ? (
                    <section className="category-detail-state" role="status" aria-live="polite">
                        <p>Đang tải danh mục du lịch...</p>
                    </section>
                ) : error ? (
                    <section className="category-detail-state" role="alert">
                        <h1>Chưa thể tải danh mục</h1>
                        <p>{error}</p>
                        <button className="btn-primary" onClick={() => reload()}>Thử lại</button>
                    </section>
                ) : !category || category.notFound ? (
                    <section className="category-detail-state">
                        <h1>Không tìm thấy danh mục</h1>
                        <p>Danh mục không tồn tại hoặc hiện chưa được hiển thị.</p>
                        <Link className="btn-primary" to="/">Về trang chủ</Link>
                    </section>
                ) : (
                    <>
                        <header className="category-detail-intro">
                            <div>
                                <span className="category-detail-eyebrow">KHÁM PHÁ THEO SỞ THÍCH</span>
                                <h1>{category.name}</h1>
                                <p>{category.description || `Khám phá những địa điểm và trải nghiệm thuộc danh mục ${category.name}.`}</p>
                                <span className="category-detail-count">{category.destinations.length} địa điểm đang hiển thị</span>
                            </div>
                            <CategoryCover key={category.slug} image={category.image} name={category.name} />
                        </header>

                        <CategoryDestinations key={category.id} category={category} />
                        <a className="category-detail-back" href="/#categories">← Xem tất cả danh mục du lịch</a>
                    </>
                )}
            </main>
            <Footer />
        </>
    );
}

export default CategoryDetail;
