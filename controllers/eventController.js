import { eventCollection as Event } from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import { ObjectId } from "mongodb";
import formidable from "formidable";
import os from "os";

// Get events
export const getEvents = async (req, res) => {
  try {
    const { id, type, limit = 5, page = 1 } = req.query;

    // Case 1: Get event by id
    if (id) {
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid event id",
        });
      }
      const event = await Event.findOne({
        _id: new ObjectId(id),
      });
      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      return res
        .status(200)
        .json({ message: "Event fetched successfully", event });
    }

    // Case 2 : Get latest event with pagination
    if (type && type === "latest") {
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const events = await Event.find({})
        .sort({ schedule: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .toArray();

      return res.status(200).json({
        message: "Events fetched successfully",
        page: parseInt(page),
        limit: parseInt(limit),
        count: events.length,
        events: events,
      });
    }

    // Case 3: Get all events
    const events = await Event.find({}).toArray();
    return res.status(200).json({
      message: "All Events fetched successfully",
      events: events,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
      error: err.message,
    });
  }
};

// create an event
export const createEvent = async (req, res) => {
  const form = formidable({
    multiples: false,
    uploadDir: os.tmpdir(),
    maxFileSize: 10 * 1024 * 1024,
    allowEmptyFiles: false,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Formidable parsing error:", err);
      return res
        .status(400)
        .json({ message: "Error parsing the file", error: err.message });
    }

    try {
      // Extract and validate fields (formidable returns arrays for form data)
      const name = Array.isArray(fields.name) ? fields.name[0] : fields.name;
      const tagline = Array.isArray(fields.tagline)
        ? fields.tagline[0]
        : fields.tagline;
      const schedule = Array.isArray(fields.schedule)
        ? fields.schedule[0]
        : fields.schedule;
      const description = Array.isArray(fields.description)
        ? fields.description[0]
        : fields.description;
      const moderator = Array.isArray(fields.moderator)
        ? fields.moderator[0]
        : fields.moderator;
      const category = Array.isArray(fields.category)
        ? fields.category[0]
        : fields.category;
      const sub_category = Array.isArray(fields.sub_category)
        ? fields.sub_category[0]
        : fields.sub_category;
      const rigor_rank = Array.isArray(fields.rigor_rank)
        ? fields.rigor_rank[0]
        : fields.rigor_rank;

      //Validation
      if (
        !name ||
        !tagline ||
        !schedule ||
        !description ||
        !moderator ||
        !category ||
        !sub_category ||
        !rigor_rank
      ) {
        return res.status(400).json({ message: "All fields are required" });
      }

      let imageUrl = null;

      if (files.image) {
        let imageFile;

        // Check if files.image is an array (formidable v3+) or single file
        if (Array.isArray(files.image)) {
          imageFile = files.image[0];
          console.log("Image file from array");
        } else {
          console.log("Image file (single)");
        }

        // Check for valid file path (formidable v3 might use newFilename)
        const filePath = imageFile?.filepath || imageFile?.newFilename;

        if (!imageFile || !filePath || imageFile.size === 0) {
          console.log("Invalid file detected");
          return res.status(400).json({
            message:
              "Invalid image file. Please ensure you've selected a valid image file.",
          });
        }

        try {
          const result = await cloudinary.uploader.upload(filePath, {
            folder: "events",
            resource_type: "auto", // Let Cloudinary auto-detect file type
          });
          imageUrl = result.secure_url;
        } catch (uploadError) {
          console.error("Cloudinary upload error:", uploadError);
          return res.status(400).json({
            message: "Error uploading image",
            error: uploadError.message,
          });
        }
      } else {
        console.log("No image file provided in request");
        return res.status(400).json({ message: "Image file is required" });
      }

      // Create new event
      const newEvent = {
        type: "event",
        uid: new ObjectId(),
        name,
        tagline,
        schedule: new Date(schedule),
        description,
        files: {
          image: imageUrl,
        },
        moderator,
        category,
        sub_category,
        rigor_rank: parseInt(rigor_rank),
        attendees: [],
      };

      const event = await Event.insertOne(newEvent);
      console.log(event);

      return res.status(201).json({
        message: "Event created successfully",
        eventId: event.insertedId,
        event: newEvent,
      });
    } catch (err) {
      console.error(err);
      return res
        .status(500)
        .json({ message: "Internal server error", error: err.message });
    }
  });
};

// update an event
export const updateEvent = async (req, res) => {
  const { id } = req.params;

  // Validate event ID
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({
      message: "Invalid event id",
    });
  }

  const form = formidable({
    multiples: false,
    uploadDir: os.tmpdir(),
    maxFileSize: 10 * 1024 * 1024,
    allowEmptyFiles: false,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Formidable parsing error:", err);
      return res
        .status(400)
        .json({ message: "Error parsing the file", error: err.message });
    }

    try {
      // Check if event exists
      const existingEvent = await Event.findOne({ _id: new ObjectId(id) });
      if (!existingEvent) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      // Extract and validate fields (formidable returns arrays for form data)
      const name = Array.isArray(fields.name) ? fields.name[0] : fields.name;
      const tagline = Array.isArray(fields.tagline)
        ? fields.tagline[0]
        : fields.tagline;
      const schedule = Array.isArray(fields.schedule)
        ? fields.schedule[0]
        : fields.schedule;
      const description = Array.isArray(fields.description)
        ? fields.description[0]
        : fields.description;
      const moderator = Array.isArray(fields.moderator)
        ? fields.moderator[0]
        : fields.moderator;
      const category = Array.isArray(fields.category)
        ? fields.category[0]
        : fields.category;
      const sub_category = Array.isArray(fields.sub_category)
        ? fields.sub_category[0]
        : fields.sub_category;
      const rigor_rank = Array.isArray(fields.rigor_rank)
        ? fields.rigor_rank[0]
        : fields.rigor_rank;

      // Build update object - only include fields that are provided
      const updateData = {};

      if (name) updateData.name = name;
      if (tagline) updateData.tagline = tagline;
      if (schedule) updateData.schedule = new Date(schedule);
      if (description) updateData.description = description;
      if (moderator) updateData.moderator = moderator;
      if (category) updateData.category = category;
      if (sub_category) updateData.sub_category = sub_category;
      if (rigor_rank) updateData.rigor_rank = parseInt(rigor_rank);

      // Handle image upload if provided
      if (files.image) {
        let imageFile;

        // Check if files.image is an array (formidable v3+) or single file
        if (Array.isArray(files.image)) {
          imageFile = files.image[0];
        } else {
          imageFile = files.image;
        }

        // Check for valid file path
        const filePath = imageFile?.filepath || imageFile?.newFilename;

        if (!imageFile || !filePath || imageFile.size === 0) {
          return res.status(400).json({
            message:
              "Invalid image file. Please ensure you've selected a valid image file.",
          });
        }

        try {
          const result = await cloudinary.uploader.upload(filePath, {
            folder: "events",
            resource_type: "auto",
          });
          
          // Update the files.image field
          updateData.files = {
            ...existingEvent.files,
            image: result.secure_url
          };
        } catch (uploadError) {
          console.error("Cloudinary upload error:", uploadError);
          return res.status(400).json({
            message: "Error uploading image",
            error: uploadError.message,
          });
        }
      }

      // Check if there's anything to update
      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          message: "No valid fields provided for update",
        });
      }

      // Perform the update
      const result = await Event.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      // Get the updated event
      const updatedEvent = await Event.findOne({ _id: new ObjectId(id) });

      return res.status(200).json({
        message: "Event updated successfully",
        event: updatedEvent,
      });
    } catch (err) {
      console.error(err);
      return res
        .status(500)
        .json({ message: "Internal server error", error: err.message });
    }
  });
};

// delete an event
export const deleteEvent = async (req,res)=>{
    const {id} = req.params;

    try{
        if(!ObjectId.isValid(id)){
            return res.status(400).json({
                message: "Invalid event id",
            });
        }

        const event = await Event.deleteOne({_id: new ObjectId(id)});
        console.log("Delete result:", event);
        if(event.deletedCount === 0){
            return res.status(404).json({
                message: "Event not found",
            })
        }
        return res.status(200).json({
            message: "Event deleted successfully",
        });
    }
    catch(err){
        return res.status(500).json({
            message: "Internal server error",
            error: err.message,
            });
    }
}