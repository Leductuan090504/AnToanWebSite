import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../config/utils";
import Item from "../Compoments/Item/Item";
import "./CSS/SearchResults.css";

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!query) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Decode và sanitize query từ URL
        const decodedQuery = decodeURIComponent(query);
        
        // Validate query
        if (decodedQuery.trim().length === 0) {
          setError("Từ khóa tìm kiếm không hợp lệ");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          `${BASE_URL}/products/search?q=${encodeURIComponent(decodedQuery)}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );

        const result = res.data;
        if (result.success) {
          setSearchResults(result.data || []);
        } else {
          setError(result.message || "Không tìm thấy kết quả");
        }
      } catch (error) {
        console.error("Search error:", error);
        setError(
          error.response?.data?.message ||
            "Đã xảy ra lỗi khi tìm kiếm. Vui lòng thử lại."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [query]);

  // React tự động escape HTML, nhưng để an toàn ta vẫn validate

  if (loading) {
    return (
      <div className="search-results">
        <div className="search-loading">
          <p>Đang tìm kiếm...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="search-results">
        <div className="search-error">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // React tự động escape HTML khi render, nên an toàn
  const displayQuery = query ? decodeURIComponent(query) : "";

  return (
    <div className="search-results">
      <div className="search-results-header">
        <h2>
          Kết quả tìm kiếm cho: <span className="search-query">"{displayQuery}"</span>
        </h2>
        <p className="search-count">
          Tìm thấy {searchResults.length} sản phẩm
        </p>
      </div>

      {searchResults.length === 0 ? (
        <div className="search-no-results">
          <p>Không tìm thấy sản phẩm nào phù hợp với từ khóa "{displayQuery}"</p>
          <p className="search-suggestions">
            Gợi ý: Thử tìm kiếm với từ khóa khác hoặc kiểm tra lại chính tả
          </p>
        </div>
      ) : (
        <div className="search-results-grid">
          {searchResults.map((item, i) => (
            <Item
              key={item.id || i}
              id={item.id}
              name={item.name}
              image={item.image}
              new_price={item.new_price}
              old_price={item.old_price}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults;

