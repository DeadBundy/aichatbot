import Journal from '../models/journal.model.js';

export const getAllJournals = async (req, res) => {
  try {
    const journals = await Journal.find({ userId: req.user._id })
      .select('date mood') // Only need date and mood for the sidebar
      .sort({ date: -1 }); // Newest first
    res.json({ success: true, journals });
  } catch (error) {
    console.error("Error in getAllJournals:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

export const getJournalByDate = async (req, res) => {
  try {
    const { date } = req.params; 
    const journal = await Journal.findOne({ userId: req.user._id, date });
    res.json({ success: true, journal: journal || { date, content: '' } });
  } catch (error) {
    console.error("Error in getJournalByDate:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

export const saveJournal = async (req, res) => {
  try {
    const { date, content, mood } = req.body;
    let journal = await Journal.findOne({ userId: req.user._id, date });
    if (journal) {
      journal.content = content;
      if (mood) journal.mood = mood;
      await journal.save();
    } else {
      journal = await Journal.create({ userId: req.user._id, date, content, mood });
    }
    res.json({ success: true, journal });
  } catch (error) {
    console.error("Error in saveJournal:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
