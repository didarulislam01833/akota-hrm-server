const Notice = require('../models/Notice');

// ১. নতুন নোটিশ তৈরি করা (শুধুমাত্র অ্যাডমিন)
exports.createNotice = async (req, res) => {
    try {
        const { title, content, category } = req.body;
        const newNotice = new Notice({
            title,
            content,
            category,
            postedBy: req.user.id
        });
        await newNotice.save();
        res.status(201).json({ success: true, message: "Notice Published Successfully", notice: newNotice });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ২. সব নোটিশ দেখা (সবাই দেখতে পারবে)
exports.getAllNotices = async (req, res) => {
    try {
        const notices = await Notice.find()
            .populate('postedBy', 'name')
            .sort({ createdAt: -1 }); // নতুনগুলো আগে দেখাবে
        res.status(200).json(notices);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ৩. নোটিশ ডিলিট করা (শুধুমাত্র অ্যাডমিন)
exports.deleteNotice = async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Notice Deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};