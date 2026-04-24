const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// ১. সব টাস্ক দেখা (অ্যাডমিন সবারটা, এমপ্লয়ি নিজেরটা)
router.get('/all', verifyToken, taskController.getTasks);

// ২. ড্যাশবোর্ডের জন্য স্ট্যাটাস সামারি (নতুন - এটি /all এর আগে বা পরে রাখা যায়)
router.get('/stats', verifyToken, taskController.getTaskStats);

// ৩. নতুন টাস্ক তৈরি করা (শুধুমাত্র অ্যাডমিন)
router.post('/create', verifyToken, isAdmin, taskController.createTask);

// ৪. টাস্ক স্ট্যাটাস এবং প্রগ্রেস আপডেট করা (সবাই পারবে)
router.put('/update/:id', verifyToken, taskController.updateTaskStatus);

// ৫. টাস্ক চ্যাটে মেসেজ পাঠানো
router.post('/:id/message', verifyToken, taskController.addMessage);

// ৬. টাস্ক ডিলিট করা (শুধুমাত্র অ্যাডমিন)
router.delete('/:id', verifyToken, isAdmin, taskController.deleteTask);

module.exports = router;