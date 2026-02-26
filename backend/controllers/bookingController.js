import Booking from "../models/Booking.js";
import User from "../models/User.js";

function getWeekNumber(date) {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

function getAssignedBatch(date) {
  const weekNumber = getWeekNumber(date);
  const day = date.getDay(); // 0 = Sun

  const isOddWeek = weekNumber % 2 === 1;

  // Mon Tue Wed
  if (day >= 1 && day <= 3) {
    return isOddWeek ? 1 : 2;
  }

  // Thu Fri
  if (day === 4 || day === 5) {
    return isOddWeek ? 2 : 1;
  }

  return null; // Weekend
}

function checkTomorrowBooking(date) {
  const now = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);

  if (date.toDateString() === tomorrow.toDateString()) {
    if (now.getHours() < 15) {
      return false;
    }
  }

  return true;
}

export const bookSeat = async (req, res) => {
  try {
    const { date } = req.body;
    const userId = req.user.id;

    const bookingDate = new Date(date);

    if (bookingDate.getDay() === 0 || bookingDate.getDay() === 6) {
      return res.status(400).json({
        message: "Booking not allowed on weekends",
      });
    }

    if (!checkTomorrowBooking(bookingDate)) {
      return res.status(400).json({
        message: "Tomorrow booking allowed only after 3PM",
      });
    }

    const existing = await Booking.findOne({
      user: userId,
      date: bookingDate,
      status: "active",
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have a booking for this date",
      });
    }

    const user = await User.findById(userId);
    const assignedBatch = getAssignedBatch(bookingDate);

    const confirmedCount = await Booking.countDocuments({
      date: bookingDate,
      type: "confirmed",
      status: "active",
    });

    const bufferCount = await Booking.countDocuments({
      date: bookingDate,
      type: "buffer",
      status: "active",
    });

    const MAX_CONFIRMED = 40;
    const BASE_BUFFER = 10;
    const MAX_TOTAL = 50;

    const dynamicBuffer = BASE_BUFFER + (MAX_CONFIRMED - confirmedCount);

    if (user.batch === assignedBatch) {
      if (confirmedCount >= MAX_CONFIRMED) {
        return res.status(400).json({
          message: "Confirmed seats are full",
        });
      }

      const booking = await Booking.create({
        user: userId,
        date: bookingDate,
        type: "confirmed",
      });

      return res.json({
        message: "Confirmed seat booked",
        booking,
      });
    } else {
      if (bufferCount >= dynamicBuffer) {
        return res.status(400).json({
          message: "Buffer seats are full",
        });
      }

      if (confirmedCount + bufferCount >= MAX_TOTAL) {
        return res.status(400).json({
          message: "All seats are full",
        });
      }

      const booking = await Booking.create({
        user: userId,
        date: bookingDate,
        type: "buffer",
      });

      return res.json({
        message: "Buffer seat booked",
        booking,
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { date } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      user: userId,
      date: new Date(date),
      status: "active",
    });

    if (!booking) {
      return res.status(400).json({
        message: "No active booking found",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    return res.json({
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const getAvailability = async (req, res) => {
  try {
    const { date } = req.query;
    const bookingDate = new Date(date);

    const confirmedCount = await Booking.countDocuments({
      date: bookingDate,
      type: "confirmed",
      status: "active",
    });

    const bufferCount = await Booking.countDocuments({
      date: bookingDate,
      type: "buffer",
      status: "active",
    });

    const MAX_CONFIRMED = 40;
    const BASE_BUFFER = 10;
    const MAX_TOTAL = 50;

    const dynamicBuffer = BASE_BUFFER + (MAX_CONFIRMED - confirmedCount);

    return res.json({
      confirmedBooked: confirmedCount,
      confirmedRemaining: MAX_CONFIRMED - confirmedCount,
      bufferBooked: bufferCount,
      bufferRemaining: dynamicBuffer - bufferCount,
      totalBooked: confirmedCount + bufferCount,
      totalRemaining: MAX_TOTAL - (confirmedCount + bufferCount),
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const getHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ date: -1 })
      .lean();
    return res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden" });
    }
    const bookings = await Booking.find({})
      .populate('user', 'fullName email batch squad')
      .sort({ createdAt: -1 })
      .lean();
    return res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
