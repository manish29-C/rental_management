import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiFacebook, FiTwitter, FiInstagram, FiMail } from 'react-icons/fi';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-brand rounded-lg flex items-center justify-center">
              <FiHome className="text-white" size={18} />
            </div>
            <span className="font-bold text-xl text-white">Escape Rentals</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Your trusted platform for discovering and booking beautiful properties worldwide.
          </p>
          <div className="flex gap-4 mt-4">
            <FiFacebook className="cursor-pointer hover:text-white transition-colors" size={20} />
            <FiTwitter className="cursor-pointer hover:text-white transition-colors" size={20} />
            <FiInstagram className="cursor-pointer hover:text-white transition-colors" size={20} />
            <FiMail className="cursor-pointer hover:text-white transition-colors" size={20} />
          </div>
        </div>

        {/* Links */}
        <div>
          <h4 className="font-semibold text-white mb-4">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/properties" className="hover:text-white transition-colors">Browse Properties</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">For Hosts</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/register" className="hover:text-white transition-colors">List Your Property</Link></li>
            <li><Link to="/host" className="hover:text-white transition-colors">Host Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/contact" className="hover:text-white transition-colors">Help Center</Link></li>
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-500">© 2024 Escape Rentals. All rights reserved.</p>
        <p className="text-sm text-gray-500">Made with ❤️ for amazing travel experiences</p>
      </div>
    </div>
  </footer>
);

export default Footer;
