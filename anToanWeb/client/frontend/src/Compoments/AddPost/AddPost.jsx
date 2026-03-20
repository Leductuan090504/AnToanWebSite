import React, { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import CSS cho editor

export default function AddPost() {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Tiêu đề:", title);
    console.log("Nội dung:", content);
    // Gửi về API ở đây nếu có
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-item">🏠 Trang Chủ</div>
        <div className="sidebar-item">📂 Thông Tin Của Tôi
          <div className="sidebar-subitem">👤 Thông Tin Cá Nhân</div>
          <div className="sidebar-subitem">📞 Thông Tin Liên Hệ</div>
          <div className="sidebar-subitem">✉️ Emails</div>
        </div>
      </aside>

      <main className="content">
        <div className="form-container">
          <h2 className="form-title">Thêm bài viết</h2>
          <form onSubmit={handleSubmit}>
            <select className="input" required>
              <option value="">Chọn danh mục</option>
              <option value="1">Tin tức</option>
              <option value="2">Giải trí</option>
            </select>
            <input
              className="input"
              type="text"
              placeholder="Tiêu đề"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              className="quill-editor"
              placeholder="Nội dung bài viết..."
            />
            <button className="btn" type="submit">Thêm</button>
          </form>
        </div>
      </main>
    </div>
  );
}
