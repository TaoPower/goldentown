require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const session = require('express-session');
const discordService = require('./services/discordService');
const discordConfig = require('../config/discord');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'goldentownrp_dev_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // set true in prod with HTTPS
        maxAge: 8 * 60 * 60 * 1000 // 8 hours
    }
}));

// Serve static assets from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Public Config API (Exposes URLs and non-sensitive options)
app.get('/api/config', (req, res) => {
    res.json({
        urls: discordConfig.urls,
        serverIp: process.env.SERVER_IP || "COOMING SOON"
    });
});

// Discord Department APIs
app.get('/api/departments', async (req, res) => {
    try {
        const data = await discordService.getDepartments();
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch department data" });
    }
});

app.get('/api/departments/police', async (req, res) => {
    try {
        const data = await discordService.getDepartmentById('police');
        if (!data) return res.status(404).json({ success: false, error: "Police department not found" });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch police department" });
    }
});

app.get('/api/departments/ems', async (req, res) => {
    try {
        const data = await discordService.getDepartmentById('ems');
        if (!data) return res.status(404).json({ success: false, error: "EMS department not found" });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch EMS department" });
    }
});

app.get('/api/members/:id', async (req, res) => {
    try {
        const member = await discordService.getMemberById(req.params.id);
        if (!member) return res.status(404).json({ success: false, error: "Member not found" });
        res.json({ success: true, data: member });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch member" });
    }
});

app.get('/api/staff', async (req, res) => {
    try {
        const staff = await discordService.getStaffMembers();
        res.json({ success: true, data: staff });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch staff data" });
    }
});

app.get('/api/staff/admins', async (req, res) => {
    try {
        const admins = await discordService.getAdminMembers();
        res.json({ success: true, data: admins });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch admin data" });
    }
});

app.get('/api/vinh-danh', async (req, res) => {
    try {
        const donators = await discordService.getDonators();
        const exclusiveCars = await discordService.getExclusiveCars();
        res.json({ success: true, data: { donators, exclusiveCars } });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch Vinh Danh data" });
    }
});

app.get('/api/reels', async (req, res) => {
    try {
        const reels = await discordService.getReels();
        res.json({ success: true, data: reels });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to fetch reels data" });
    }
});


// Clean URL Routes for Pages
app.get('/gioi-thieu', (req, res) => {
    res.redirect('/#about');
});

app.get('/ban-quan-tri', (req, res) => {
    res.redirect('/#team');
});

// Redirect old /luat-le to thanh-pho by default
app.get('/luat-le', (req, res) => {
    res.redirect('/luat-le/thanh-pho');
});
app.get('/luat-le/thanh-pho', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/luat-le/thanh-pho/index.html'));
});
app.get('/luat-le/canh-sat', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/luat-le/canh-sat/index.html'));
});
app.get('/luat-le/bac-si', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/luat-le/bac-si/index.html'));
});

// === ADMIN ROUTES ===
const isAdmin = (req, res, next) => {
    if (req.session && req.session.isAdmin) return next();
    res.redirect('/admin/luat-le');
};

// Admin login page (GET)
app.get('/admin/luat-le', (req, res) => {
    if (req.session.isAdmin) return res.redirect('/admin/luat-le/dashboard');
    res.sendFile(path.join(__dirname, '../public/admin/luat-le/index.html'));
});

// Admin login (POST)
app.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (
        username === process.env.ADMIN_USER &&
        password === process.env.ADMIN_PASS
    ) {
        req.session.isAdmin = true;
        req.session.adminUser = username;
        return res.json({ success: true, redirect: '/admin/luat-le/dashboard' });
    }
    return res.status(401).json({ success: false, message: 'Sai tên đăng nhập hoặc mật khẩu.' });
});

// Admin logout
app.get('/admin/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/admin/luat-le');
});

// Admin Dashboard (protected)
app.get('/admin/luat-le/dashboard', isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin/luat-le/dashboard.html'));
});

app.get('/ban-nganh', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/ban-nganh/index.html'));
});

app.get('/gia-toc', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/gia-toc/index.html'));
});

app.get('/vinh-danh', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/vinh-danh/index.html'));
});

app.get('/ao-top-top', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/ao-top-top/index.html'));
});

// Fallback to main landing page for home or unknown html requests
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

module.exports = app;
