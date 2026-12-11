const express = require("express");
const pool = require("./db");
const cors = require("cors");

const app = express();
const PORT = 3000;
app.use(cors());

app.use(express.json());

app.get("/api/assignments", async (request, response) => {
  try {
    const result = await pool.query(
      "SELECT * FROM assignments ORDER BY id"
    );

    response.json(result.rows);
  } catch (error) {
    console.error(error.message);
    response.status(500).json({
      message: "Failed to fetch assignments",
    });
  }
});

app.get("/api/assignments/:id", async (request, response) => {
  const id = request.params.id;

  try {
    const result = await pool.query(
      "SELECT * FROM assignments WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return response.status(404).json({
        message: "Assignment not found",
      });
    }

    response.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    response.status(500).json({
      message: "Failed to fetch assignment",
    });
  }
});

app.put("/api/assignments/:id", async (request, response) => {
  const id = request.params.id;//get id from URL store in var called id
  const { student_name, title, subject, due_date } = request.body;

  if (!student_name || !title || !subject || !due_date) {
    return response.status(400).json({
      message: "All fields are required",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE assignments
      SET student_name = $1,
        title = $2,
        subject = $3,
        due_date = $4
      WHERE id = $5
      RETURNING *`,
      [student_name, title, subject, due_date, id]
    );

    if (result.rows.length === 0) {
      return response.status(404).json({
        message: "Assignment not found",
      });
    }

    response.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    response.status(500).json({
      message: "Failed to update assignment",
    });
  }
});

app.patch("/api/assignments/:id/status", async (request, response) => {
  const id = request.params.id;

  try {
    const result = await pool.query(
      `UPDATE assignments
       SET status = 'completed'
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return response.status(404).json({
        message: "Assignment not found",
      });
    }

    response.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    response.status(500).json({
      message: "Failed to save assignment as completed",
    });
  }
});
//form to API to database flow
//react send info express -> express recieve ->check all field whether filled ->
//postgre save assignment-> express send success resp to react
app.post("/api/assignments", async (request, response) => {
  const { student_name, title, subject, due_date } = request.body;

  if (!student_name || !title || !subject || !due_date) {
    return response.status(400).json({
      message: "All fields are required",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO assignments
        (student_name, title, subject, due_date)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [student_name, title, subject, due_date]
    );

    response.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    response.status(500).json({
      message: "Failed to create assignment",
    });
  }
});

app.delete("/api/assignments/:id", async (request, response) => {
  const id = request.params.id;

  try {
    const result = await pool.query(
      `DELETE FROM assignments
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return response.status(404).json({
        message: "Assignment not found",
      });
    }

    response.json({
      message: "Assignment deleted successfully",
      assignment: result.rows[0],
    });
  } catch (error) {
    console.error(error.message);

    response.status(500).json({
      message: "Failed to delete assignment",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
