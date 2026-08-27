const discordConfig = require('../../config/discord.js');

const DISCORD_API = 'https://discord.com/api/v10';
const CDN_URL = 'https://cdn.discordapp.com';

class DiscordService {
    constructor() {
        this.cache = {
            departments: { data: null, timestamp: 0 },
            admins: { data: null, timestamp: 0 },
            donators: { data: null, timestamp: 0 },
            cars: { data: null, timestamp: 0 },
            reels: { data: null, timestamp: 0 },
            staff: { data: null, timestamp: 0 }
        };
        this.CACHE_TTL = 45000; // 45 seconds cache
    }

    async discordRequest(endpoint) {
        const token = process.env.DISCORD_BOT_TOKEN;
        if (!token) {
            console.warn('[DiscordService] Warning: DISCORD_BOT_TOKEN is not set.');
            return null;
        }

        try {
            const res = await fetch(`${DISCORD_API}${endpoint}`, {
                headers: {
                    'Authorization': `Bot ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (!res.ok) {
                console.error(`[DiscordService] API Error ${res.status}: ${res.statusText} - ${endpoint}`);
                return null;
            }
            return await res.json();
        } catch (err) {
            console.error(`[DiscordService] Fetch Error: ${err.message}`);
            return null;
        }
    }

    getAvatarUrl(userId, userAvatar, guildId = null, guildAvatar = null, size = 256) {
        if (guildAvatar && guildId) {
            return `${CDN_URL}/guilds/${guildId}/users/${userId}/avatars/${guildAvatar}.webp?size=${size}`;
        }
        if (userAvatar) {
            return `${CDN_URL}/avatars/${userId}/${userAvatar}.webp?size=${size}`;
        }
        // Fallback default avatar
        const defaultAvatarIndex = (BigInt(userId) >> 22n) % 6n;
        return `${CDN_URL}/embed/avatars/${Number(defaultAvatarIndex)}.png`;
    }

    async fetchDepartmentMembers() {
        const now = Date.now();
        if (this.cache.departments.data && (now - this.cache.departments.timestamp < this.CACHE_TTL)) {
            return this.cache.departments.data;
        }

        const result = {
            connected: !!process.env.DISCORD_BOT_TOKEN,
            lastUpdated: new Date().toISOString(),
            guildId: discordConfig.guildId,
            departments: {}
        };

        const deptKeys = Object.keys(discordConfig.departments);

        // Fallback template
        const buildFallback = () => {
            for (const key of deptKeys) {
                const deptDef = discordConfig.departments[key];
                result.departments[key] = {
                    ...deptDef,
                    totalCount: 0,
                    roles: deptDef.roles.map(r => ({ ...r, memberCount: 0 })),
                    members: []
                };
            }
            return result;
        };

        if (!discordConfig.guildId) return buildFallback();

        const [members, rolesData] = await Promise.all([
            this.discordRequest(`/guilds/${discordConfig.guildId}/members?limit=1000`),
            this.discordRequest(`/guilds/${discordConfig.guildId}/roles`)
        ]);

        if (!members || !rolesData) return buildFallback();

        const rolesMap = new Map(rolesData.map(r => [r.id, r]));

        for (const key of deptKeys) {
            const deptDef = discordConfig.departments[key];
            const deptMembers = [];
            const roleCounts = {};
            deptDef.roles.forEach(r => { roleCounts[r.id] = 0; });

            deptDef.roles.forEach(roleConfig => {
                // Find all members having this role
                members.forEach(member => {
                    if (member.roles.includes(roleConfig.id)) {
                        const exists = deptMembers.some(m => m.id === member.user.id);
                        if (!exists) {
                            deptMembers.push({
                                id: member.user.id,
                                username: member.user.username,
                                displayName: member.nick || member.user.global_name || member.user.username,
                                avatarUrl: this.getAvatarUrl(member.user.id, member.user.avatar, discordConfig.guildId, member.avatar, 256),
                                roleId: roleConfig.id,
                                roleName: roleConfig.name,
                                rankTitle: roleConfig.title,
                                priority: roleConfig.priority,
                                featured: roleConfig.featured,
                                isVerified: discordConfig.verifyRoleId ? member.roles.includes(discordConfig.verifyRoleId) : true,
                                department: deptDef.shortName
                            });
                        }
                        roleCounts[roleConfig.id] = (roleCounts[roleConfig.id] || 0) + 1;
                    }
                });
            });

            deptMembers.sort((a, b) => a.priority - b.priority);

            result.departments[key] = {
                id: deptDef.id,
                name: deptDef.name,
                shortName: deptDef.shortName,
                badgeIcon: deptDef.badgeIcon,
                themeColor: deptDef.themeColor,
                description: deptDef.description,
                totalCount: deptMembers.length,
                roles: deptDef.roles.map(r => ({
                    ...r,
                    memberCount: roleCounts[r.id] || 0
                })),
                members: deptMembers
            };
        }

        this.cache.departments = { data: result, timestamp: now };
        return result;
    }

    async getDepartments() {
        return await this.fetchDepartmentMembers();
    }

    async getDepartmentById(id) {
        const all = await this.fetchDepartmentMembers();
        return all.departments[id] || null;
    }

    async getMemberById(memberId) {
        const all = await this.fetchDepartmentMembers();
        for (const deptKey in all.departments) {
            const found = all.departments[deptKey].members.find(m => m.id === memberId);
            if (found) return found;
        }
        return null;
    }

    async getStaffMembers() {
        const now = Date.now();
        if (this.cache.staff.data && (now - this.cache.staff.timestamp < this.CACHE_TTL)) {
            return this.cache.staff.data;
        }

        const featuredStaff = discordConfig.featuredStaff || [];
        const result = [];

        for (const staffDef of featuredStaff) {
            const entry = {
                userId: staffDef.userId,
                name: staffDef.name,
                role: staffDef.role,
                cardTheme: staffDef.cardTheme,
                roleIcon: staffDef.roleIcon,
                featured: staffDef.featured,
                websiteUrl: staffDef.websiteUrl || '',
                discordUrl: staffDef.discordUrl || discordConfig.urls.discord,
                avatarUrl: '/assets/logo/Logo.gif', // fallback
                username: '',
                displayName: staffDef.name
            };

            if (staffDef.userId && !staffDef.userId.startsWith('USER_ID')) {
                const user = await this.discordRequest(`/users/${staffDef.userId}`);
                if (user) {
                    entry.avatarUrl = this.getAvatarUrl(user.id, user.avatar, null, null, 256);
                    entry.username = user.username;
                    entry.displayName = user.global_name || user.username;
                }
            }
            result.push(entry);
        }

        this.cache.staff = { data: result, timestamp: now };
        return result;
    }

    async getAdminMembers() {
        const now = Date.now();
        if (this.cache.admins.data && (now - this.cache.admins.timestamp < this.CACHE_TTL)) {
            return this.cache.admins.data;
        }

        const adminRoleIds = discordConfig.adminRoleIds || [];
        const admins = [];

        if (!discordConfig.guildId) return admins;

        const [members, rolesData] = await Promise.all([
            this.discordRequest(`/guilds/${discordConfig.guildId}/members?limit=1000`),
            this.discordRequest(`/guilds/${discordConfig.guildId}/roles`)
        ]);

        if (!members || !rolesData) return admins;
        const rolesMap = new Map(rolesData.map(r => [r.id, r]));

        for (const roleId of adminRoleIds) {
            if (!roleId || roleId.startsWith('ADMIN_ROLE')) continue;
            const role = rolesMap.get(roleId);
            if (role) {
                members.forEach(member => {
                    if (member.roles.includes(roleId)) {
                        const exists = admins.some(m => m.id === member.user.id);
                        if (!exists) {
                            admins.push({
                                id: member.user.id,
                                username: member.user.username,
                                displayName: member.nick || member.user.global_name || member.user.username,
                                avatarUrl: this.getAvatarUrl(member.user.id, member.user.avatar, discordConfig.guildId, member.avatar, 128),
                                roleName: role.name
                            });
                        }
                    }
                });
            }
        }

        this.cache.admins = { data: admins, timestamp: now };
        return admins;
    }

    async getDonators() {
        const now = Date.now();
        if (this.cache.donators.data && (now - this.cache.donators.timestamp < this.CACHE_TTL)) {
            return this.cache.donators.data;
        }

        const donators = [];
        const roleId = discordConfig.vinhDanh?.donatorRoleId;
        if (!discordConfig.guildId || !roleId || roleId.startsWith("DONATOR")) return donators;

        const [members, rolesData] = await Promise.all([
            this.discordRequest(`/guilds/${discordConfig.guildId}/members?limit=1000`),
            this.discordRequest(`/guilds/${discordConfig.guildId}/roles`)
        ]);

        if (!members || !rolesData) return donators;
        const role = rolesData.find(r => r.id === roleId);

        if (role) {
            members.forEach(member => {
                if (member.roles.includes(roleId)) {
                    donators.push({
                        id: member.user.id,
                        username: member.user.username,
                        displayName: member.nick || member.user.global_name || member.user.username,
                        avatarUrl: this.getAvatarUrl(member.user.id, member.user.avatar, discordConfig.guildId, member.avatar, 256),
                        roleName: role.name
                    });
                }
            });
        }

        this.cache.donators = { data: donators, timestamp: now };
        return donators;
    }

    async getExclusiveCars() {
        const now = Date.now();
        if (this.cache.cars.data && (now - this.cache.cars.timestamp < this.CACHE_TTL)) {
            return this.cache.cars.data;
        }

        const cars = [];
        const channelId = discordConfig.vinhDanh?.exclusiveCarsChannelId;
        if (!channelId || channelId.startsWith("CARS_CHANNEL")) return cars;

        const messages = await this.discordRequest(`/channels/${channelId}/messages?limit=50`);
        if (!messages) return cars;

        messages.forEach(msg => {
            if (msg.attachments && msg.attachments.length > 0) {
                const attachment = msg.attachments[0];
                if (attachment.content_type && attachment.content_type.startsWith('image/')) {
                    const lines = (msg.content || "").split('\n').map(l => l.trim()).filter(l => l.length > 0);
                    const carName = lines.length > 0 ? lines[0] : "UNKNOWN CAR";
                    const ownerName = lines.length > 1 ? lines[1] : (msg.author.global_name || msg.author.username);

                    cars.push({
                        id: msg.id,
                        carName: carName,
                        ownerName: ownerName,
                        imageUrl: attachment.url,
                        author: {
                            username: msg.author.username,
                            displayName: msg.author.global_name || msg.author.username,
                            avatarUrl: this.getAvatarUrl(msg.author.id, msg.author.avatar, null, null, 128)
                        }
                    });
                }
            }
        });

        this.cache.cars = { data: cars, timestamp: now };
        return cars;
    }

    async getReels() {
        const now = Date.now();
        if (this.cache.reels.data && (now - this.cache.reels.timestamp < this.CACHE_TTL)) {
            return this.cache.reels.data;
        }

        const reels = [];
        const channelId = discordConfig.reels?.channelId;
        if (!channelId || channelId.startsWith("REELS_CHANNEL")) return reels;

        const messages = await this.discordRequest(`/channels/${channelId}/messages?limit=30`);
        if (!messages) return reels;

        messages.forEach(msg => {
            let videoUrl = null;
            let videoType = null;
            let originalContent = msg.content || "";

            if (msg.attachments && msg.attachments.length > 0) {
                const attachment = msg.attachments[0];
                if (attachment.content_type && attachment.content_type.startsWith('video/')) {
                    videoUrl = attachment.url;
                    videoType = 'video';
                }
            }

            if (!videoUrl && originalContent) {
                const tiktokRegex = /(https?:\/\/(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/\d+|https?:\/\/vt\.tiktok\.com\/\w+)/i;
                const youtubeRegex = /(https?:\/\/(?:www\.)?youtube\.com\/shorts\/[\w-]+)/i;
                
                const tkMatch = originalContent.match(tiktokRegex);
                const ytMatch = originalContent.match(youtubeRegex);

                if (tkMatch) {
                    videoUrl = tkMatch[0];
                    videoType = 'tiktok';
                } else if (ytMatch) {
                    videoUrl = ytMatch[0];
                    videoType = 'youtube';
                }
            }

            if (videoUrl) {
                reels.push({
                    id: msg.id,
                    videoUrl: videoUrl,
                    videoType: videoType,
                    description: originalContent,
                    author: {
                        id: msg.author.id,
                        username: msg.author.username,
                        displayName: msg.author.global_name || msg.author.username,
                        avatarUrl: this.getAvatarUrl(msg.author.id, msg.author.avatar, null, null, 128),
                        isVerified: true
                    },
                    likes: Math.floor(Math.random() * 500) + 50
                });
            }
        });

        this.cache.reels = { data: reels, timestamp: now };
        return reels;
    }
}

module.exports = new DiscordService();
