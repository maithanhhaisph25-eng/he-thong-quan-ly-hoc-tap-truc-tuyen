import sys
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, "backend/python_auth")
from app import app


class TestQuizAutoGrading(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_submit_quiz_success(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchall.return_value = [
            (1, "A"),
            (2, "C"),
            (3, "B"),
            (4, "D"),
        ]

        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 10,
                    "answers": {"1": "A", "2": "c", "3": "A"},
                },
            )

        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["score"], 5.0)
        self.assertEqual(data["so_cau_dung"], 2)
        self.assertEqual(data["tong_cau"], 4)
        mock_conn.commit.assert_called_once()

    def test_submit_quiz_missing_fields(self):
        with patch("app.get_db_connection", return_value=MagicMock()):
            res = self.client.post("/api/quiz/submit", json={})

        self.assertEqual(res.status_code, 400)


if __name__ == "__main__":
    unittest.main()
