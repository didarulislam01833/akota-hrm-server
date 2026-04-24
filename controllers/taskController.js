const Task = require('../models/Task');

// ১. সব টাস্ক ফেচ করা
exports.getTasks = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: "Login required" });
        }

        let query = {};
        if (req.user.role !== 'admin') {
            query = { assignedTo: req.user.id };
        }

        const tasks = await Task.find(query).sort({ createdAt: -1 }).lean();

        const safeTasks = tasks.map(task => ({
            ...task,
            assignedTo: task.assignedTo || null,
            messages: task.messages || []
        }));

        res.status(200).json(safeTasks);
    } catch (err) {
        console.error("SERVER ERROR AT GET_TASKS:", err.message);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// ২. টাস্ক প্রগ্রেস এবং স্ট্যাটাস আপডেট করা
exports.updateTaskStatus = async (req, res) => {
    try {
        const { progress, status, comment } = req.body;
        const taskId = req.params.id;

        let updateData = {};
        if (progress !== undefined) updateData.progress = progress;
        if (status) updateData.status = status;

        const updatedTask = await Task.findByIdAndUpdate(
            taskId,
            updateData,
            { new: true }
        );

        if (!updatedTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (comment) {
            updatedTask.messages.push({
                sender: req.user.id,
                text: `[Progress Update]: ${comment} (Progress: ${progress || updatedTask.progress}%)`,
                timestamp: new Date()
            });
            await updatedTask.save();
        }

        res.status(200).json(updatedTask);
    } catch (err) {
        console.error("UPDATE ERROR:", err.message);
        res.status(500).json({ message: "Failed to update progress" });
    }
};

// ৩. চ্যাটে মেসেজ পাঠানো
exports.addMessage = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ message: "Text is empty" });

        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        task.messages.push({
            sender: req.user.id,
            text: text,
            timestamp: new Date()
        });

        await task.save();
        res.status(200).json(task);
    } catch (err) {
        console.error("ADD MESSAGE ERROR:", err.message);
        res.status(500).json({ message: "Message failed" });
    }
};

// ৪. ড্যাশবোর্ডের জন্য টাস্ক স্ট্যাটিসটিকস (NEW FEATURE)
exports.getTaskStats = async (req, res) => {
    try {
        const stats = await Task.aggregate([
            {
                $group: {
                    _id: "$status", // Status অনুযায়ী গ্রুপ করা (Pending, Ongoing, Done)
                    count: { $sum: 1 } // প্রতি গ্রুপের টাস্ক সংখ্যা গণনা করা
                }
            }
        ]);

        // ডাটা ফরম্যাট করা যাতে ফ্রন্টএন্ডে সহজে চার্টে বসানো যায়
        const formattedStats = stats.map(item => ({
            name: item._id || 'Unassigned',
            value: item.count
        }));

        res.status(200).json(formattedStats);
    } catch (err) {
        console.error("STATS ERROR:", err.message);
        res.status(500).json({ message: "Could not fetch stats" });
    }
};

// ৫. নতুন টাস্ক তৈরি করা
exports.createTask = async (req, res) => {
    try {
        const newTask = new Task({
            ...req.body,
            createdBy: req.user.id,
            progress: 0,
            status: 'Pending'
        });
        await newTask.save();
        res.status(201).json(newTask);
    } catch (err) {
        res.status(500).json({ message: "Create failed" });
    }
};

// ৬. টাস্ক ডিলিট করা
exports.deleteTask = async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
};