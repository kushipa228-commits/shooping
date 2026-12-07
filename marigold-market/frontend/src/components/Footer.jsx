import { FiGithub, FiInstagram, FiMail } from "react-icons/fi";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-row">
        <p>© {new Date().getFullYear()} Marigold Market. Built with React, Django and SQL.</p>
        <div className="socials">
          <a href="kusipa228@gmail.com" aria-label="Email"><FiMail /></a>
          <a href="#" aria-label="GitHub"><FiGithub /></a>
        </div>
      </div>
    </footer>
  );
}
