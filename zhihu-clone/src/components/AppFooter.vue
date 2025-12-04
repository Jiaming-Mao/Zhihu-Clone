<template>
  <footer class="app-footer">
    <div class="footer-container">
      <div class="footer-links">
        <a href="#">刘看山</a>
        <span>·</span>
        <a href="#">知乎指南</a>
        <span>·</span>
        <a href="#">知乎协议</a>
        <span>·</span>
        <a href="#">应用</a>
        <span>·</span>
        <a href="#">工作</a>
        <span>·</span>
        <a href="#">联系我们</a>
      </div>
      <p class="copyright">© 2025 知乎 · 京ICP证110745号</p>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background: #fff;
  border-top: 1px solid #e1e4e8;
  padding: 40px 20px;
  margin-top: 60px;
}

.footer-container {
  max-width: 1000px;
  margin: 0 auto;
  text-align: center;
}

.footer-links {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.footer-links a {
  color: #8590a6;
  font-size: 13px;
  text-decoration: none;
}

.footer-links a:hover {
  color: #0066ff;
}

.footer-links span {
  color: #e1e4e8;
}

.copyright {
  color: #8590a6;
  font-size: 12px;
}

@media (max-width: 768px) {
  .footer-links {
    flex-direction: column;
    gap: 12px;
  }

  .footer-links span {
    display: none;
  }
}
</style>
