/**
 * Golden Town Discord Integration Configuration
 * Note: Role IDs will be populated with real Discord Role IDs by the server administrator.
 */

module.exports = {
    guildId: process.env.DISCORD_GUILD_ID || "1470731821087064097",
    verifyRoleId: process.env.DISCORD_VERIFY_ROLE_ID || "1542273236748738690",
    urls: {
        verify: process.env.VERIFY_URL || "https://discord.gg/ncrfJ5Qpge",
        whitelist: process.env.WHITELIST_URL || "https://discord.gg/ncrfJ5Qpge",
        baolanh: process.env.BAO_LANH_URL || "https://discord.gg/ncrfJ5Qpge",
        discord: "https://discord.gg/ncrfJ5Qpge",
        fivemConnect: "COOMING SOON"
    },
    // Featured staff shown as lobby cards (top row)
    // Replace USER_ID_x with real Discord User IDs
    featuredStaff: [
        {
            userId: "924312332438482974",
            name: "GOLDEN FOUNDER",
            role: "FOUNDER",
            cardTheme: "gold",
            roleIcon: "ri-vip-crown-line",
            featured: true,
            websiteUrl: "",
            discordUrl: "https://discord.com/users/928448088551612427"
        },
        {
            userId: "1169265066823123100",
            name: "GAME MASTER",
            role: "GAME MASTER",
            cardTheme: "purple",
            roleIcon: "ri-compass-3-line",
            featured: false,
            websiteUrl: "",
            discordUrl: "https://discord.com/users/1169265066823123100"
        },
        {
            userId: "1320710708023001111",
            name: "DEVELOPER",
            role: "DEVELOPER",
            cardTheme: "blue",
            roleIcon: "ri-code-s-slash-line",
            featured: false,
            websiteUrl: "https://guns.lol/ntri.bshark",
            discordUrl: "https://discord.com/users/1320710708023001111"
        },
        {
            userId: "890838910387757076",
            name: "HEAD OF STAFF",
            role: "HEAD OF STAFF &\nPUBLIC RELATIONS",
            cardTheme: "mint",
            roleIcon: "ri-megaphone-line",
            featured: false,
            websiteUrl: "",
            discordUrl: "https://discord.com/users/890838910387757076"
        },
        {
            userId: "696701764954751021",
            name: "OPERATIONS",
            role: "HEAD OF GAMEPLAY &\nEXPLOIT TESTING",
            cardTheme: "amber",
            roleIcon: "ri-shield-flash-line",
            featured: false,
            websiteUrl: "",
            discordUrl: "https://discord.com/users/696701764954751021"
        }
    ],
    // Admin role IDs for the infinite slider (bottom row)
    adminRoleIds: [
        "1470731821464420398",
        "1470731821464420395",
        "1470731821464420396"
    ],
    departments: {
        police: {
            id: "police",
            name: "CẢNH SÁT",
            shortName: "LSPD",
            badgeIcon: "ri-shield-star-line",
            themeColor: "#418bf9",
            description: "Bảo vệ an ninh, trật tự và thực thi pháp luật thành phố Golden Town.",
            roles: [
                {
                    id: "1470731821456166946",
                    name: "CẢNH SÁT TRƯỞNG",
                    priority: 1,
                    featured: true,
                    title: "Chief of Police"
                },
                {
                    id: "1470731821456166943",
                    name: "CẢNH SÁT PHÓ",
                    priority: 2,
                    featured: true,
                    title: "Assistant Chief"
                },
                {
                    id: "1470731821443711046",
                    name: "QUẢN LÝ",
                    priority: 3,
                    featured: false,
                    title: "Police Captain"
                },
                {
                    id: "1470731821443711045",
                    name: "THƯ KÝ",
                    priority: 4,
                    featured: false,
                    title: "Clerk of the Scene"
                },
                {
                    id: "1470731821443711043",
                    name: "CẢNH SÁT VIÊN",
                    priority: 5,
                    featured: false,
                    title: "Police Officer"
                },
            ]
        },
        ems: {
            id: "ems",
            name: "BỆNH VIỆN",
            shortName: "EMS",
            badgeIcon: "ri-heart-pulse-line",
            themeColor: "#ff4757",
            description: "Cứu hộ y tế, chăm sóc sức khỏe và ứng cứu khẩn cấp 24/7.",
            roles: [
                {
                    id: "1470731821456166945",
                    name: "GIÁM ĐỐC BỆNH VIỆN",
                    priority: 1,
                    featured: true,
                    title: "Medical Director"
                },
                {
                    id: "1470731821456166942",
                    name: "PHÓ GIÁM ĐỐC",
                    priority: 2,
                    featured: true,
                    title: "Deputy Director"
                },
                {
                    id: "1470731821443711042",
                    name: "QUẢN LÝ BÁC SĨ",
                    priority: 3,
                    featured: false,
                    title: "Patient Management"
                },
                {
                    id: "1470731821443711040",
                    name: "BÁC SĨ",
                    priority: 4,
                    featured: false,
                    title: "DOCTOR"
                }
            ]
        }
    },
    vinhDanh: {
        donatorRoleId: process.env.DISCORD_DONATOR_ROLE_ID || "1470731821456166951", // Replace with actual Donator Role ID
        exclusiveCarsChannelId: process.env.DISCORD_CARS_CHANNEL_ID || "1470731823314243598" // Replace with actual Cars Channel ID
    },
    reels: {
        channelId: process.env.DISCORD_REELS_CHANNEL_ID || "1470731823976943671" // Replace with actual Reels Channel ID
    }
};
