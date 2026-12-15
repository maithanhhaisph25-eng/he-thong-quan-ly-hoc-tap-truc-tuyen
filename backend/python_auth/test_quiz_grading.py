import sys
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, "backend/python_auth")
from app import app


class TestQuizAutoGrading(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.sample_questions = [
            (1, "A"),
            (2, "C"),
            (3, "B"),
            (4, "D"),
        ]

    def _mock_db_with_rows(self, rows):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchall.return_value = rows
        return mock_conn

    def test_tc01_all_correct(self):
        mock_conn = self._mock_db_with_rows(self.sample_questions)
        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 10,
                    "answers": {"1": "A", "2": "C", "3": "B", "4": "D"},
                },
            )
        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["score"], 10.0)
        self.assertEqual(data["so_cau_dung"], 4)
        self.assertEqual(data["tong_cau"], 4)
        mock_conn.commit.assert_called_once()

    def test_tc02_partial_and_case_insensitive(self):
        mock_conn = self._mock_db_with_rows(self.sample_questions)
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

    def test_tc03_all_wrong(self):
        mock_conn = self._mock_db_with_rows(self.sample_questions)
        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 10,
                    "answers": {"1": "D", "2": "D", "3": "D", "4": "A"},
                },
            )
        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["score"], 0.0)
        self.assertEqual(data["so_cau_dung"], 0)

    def test_tc04_empty_answers(self):
        mock_conn = self._mock_db_with_rows(self.sample_questions)
        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={"quiz_id": 1, "student_id": 10, "answers": {}},
            )
        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["score"], 0.0)
        self.assertEqual(data["so_cau_dung"], 0)

    def test_tc05_extra_question_id_ignored(self):
        mock_conn = self._mock_db_with_rows(self.sample_questions)
        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 10,
                    "answers": {"1": "A", "999": "B"},
                },
            )
        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["so_cau_dung"], 1)
        self.assertEqual(data["tong_cau"], 4)

    def test_tc06_missing_fields(self):
        with patch("app.get_db_connection", return_value=MagicMock()):
            res = self.client.post("/api/quiz/submit", json={})
        self.assertEqual(res.status_code, 400)

    def test_tc07_quiz_not_found(self):
        mock_conn = self._mock_db_with_rows([])
        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={"quiz_id": 9999, "student_id": 10, "answers": {"1": "A"}},
            )
        self.assertEqual(res.status_code, 404)


if __name__ == "__main__":
    unittest.main()
