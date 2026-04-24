const Settings = require('../models/Settings');

/**
 * ১. সেটিংস ডাটা গেট করা (Get Settings)
 * এটি ফ্রন্টএন্ডে ডিফল্ট ভ্যালুগুলো দেখাবে
 */
exports.getSettings = async (req, res) => {
    try {
        // ডাটাবেজে প্রথম যে সেটিংস অবজেক্টটি পাবে সেটিই নিয়ে আসবে
        let settings = await Settings.findOne();

        // যদি ডাটাবেজে কোনো সেটিংস না থাকে, তবে একটি ডিফল্ট তৈরি করবে
        if (!settings) {
            settings = await Settings.create({});
        }

        return res.status(200).json({
            success: true,
            data: settings
        });
    } catch (err) {
        console.error("🔥 Get Settings Error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch settings"
        });
    }
};

/**
 * ২. সেটিংস আপডেট করা (Update Settings)
 * অ্যাডমিন প্যানেল থেকে সেভ বাটনে ক্লিক করলে এটি কাজ করবে
 */
exports.updateSettings = async (req, res) => {
    try {
        const updateData = req.body;

        // ডাটাবেজে যদি সেটিংস থাকে তবে আপডেট করবে, না থাকলে নতুন তৈরি করবে (Upsert)
        const settings = await Settings.findOneAndUpdate(
            {},
            { $set: updateData },
            { new: true, upsert: true, runValidators: true }
        );

        console.log("⚙️ Settings Updated Successfully!");

        return res.status(200).json({
            success: true,
            message: "Settings updated successfully",
            data: settings
        });
    } catch (err) {
        console.error("🔥 Update Settings Error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to update settings"
        });
    }
};