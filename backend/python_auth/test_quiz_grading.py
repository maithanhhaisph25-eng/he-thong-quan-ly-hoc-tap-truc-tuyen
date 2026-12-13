import sys
import unittest
from unittest.mock import MagicMock, patch
import pyodbc

sys.path.insert(0, "backend/python_auth")
from app import app
from quiz_grading import tao_bai_quiz, tao_quiz_kem_cau_hoi, them_cau_hoi_quiz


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
        mock_conn.close.assert_called_once()

    def test_submit_quiz_decimal_score_rounding(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchall.return_value = [
            (1, "B"),
            (2, "B"),
            (3, "C"),
        ]

        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 3,
                    "answers": {"1": " b ", "2": "B", "3": "A"},
                },
            )

        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["score"], 6.67)
        self.assertEqual(data["so_cau_dung"], 2)
        self.assertEqual(data["tong_cau"], 3)

    def test_submit_quiz_empty_answers_saves_zero_score(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchall.return_value = [
            (1, "A"),
            (2, "B"),
        ]

        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 5,
                    "answers": {},
                },
            )

        data = res.get_json()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(data["score"], 0.0)
        self.assertEqual(data["so_cau_dung"], 0)
        mock_conn.commit.assert_called_once()

    def test_submit_quiz_missing_fields(self):
        with patch("app.get_db_connection", return_value=MagicMock()):
            res = self.client.post("/api/quiz/submit", json={})

        self.assertEqual(res.status_code, 400)

    def test_submit_quiz_invalid_ids(self):
        for bad_quiz_id, bad_student_id in [(0, 1), (-2, 1), (1, 0), (True, 1), ("abc", 1)]:
            with patch("app.get_db_connection", return_value=MagicMock()):
                res = self.client.post(
                    "/api/quiz/submit",
                    json={
                        "quiz_id": bad_quiz_id,
                        "student_id": bad_student_id,
                        "answers": {},
                    },
                )
            self.assertEqual(res.status_code, 400)

    def test_submit_quiz_not_found_questions(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchall.return_value = []

        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 999,
                    "student_id": 10,
                    "answers": {"1": "A"},
                },
            )

        self.assertEqual(res.status_code, 404)
        mock_conn.commit.assert_not_called()

    def test_submit_quiz_db_error_rolls_back(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchall.return_value = [(1, "A")]
        mock_cursor.execute.side_effect = pyodbc.Error("DB insert failed")

        with patch("app.get_db_connection", return_value=mock_conn):
            res = self.client.post(
                "/api/quiz/submit",
                json={
                    "quiz_id": 1,
                    "student_id": 10,
                    "answers": {"1": "A"},
                },
            )

        self.assertEqual(res.status_code, 500)
        mock_conn.rollback.assert_called_once()


class TestCreateQuizAndQuestions(unittest.TestCase):
    def test_tao_bai_quiz_thanh_cong(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor

        kq = tao_bai_quiz(mock_conn, course_id=1, title="  Quiz Chương 1  ")

        self.assertEqual(kq["course_id"], 1)
        self.assertEqual(kq["title"], "Quiz Chương 1")
        mock_cursor.execute.assert_called_once()
        mock_conn.commit.assert_called_once()

    def test_tao_bai_quiz_thieu_tieu_de(self):
        mock_conn = MagicMock()
        with self.assertRaises(ValueError):
            tao_bai_quiz(mock_conn, course_id=1, title="   ")

    def test_them_cau_hoi_quiz_thanh_cong(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor

        kq = them_cau_hoi_quiz(
            mock_conn,
            quiz_id=2,
            question_text="2 + 2 bằng mấy?",
            option_a="3",
            option_b="4",
            option_c="5",
            option_d="6",
            correct_option="b",
        )

        self.assertEqual(kq["quiz_id"], 2)
        self.assertEqual(kq["correct_option"], "B")
        mock_cursor.execute.assert_called_once()
        mock_conn.commit.assert_called_once()

    def test_them_cau_hoi_sai_dap_an(self):
        mock_conn = MagicMock()
        with self.assertRaises(ValueError):
            them_cau_hoi_quiz(
                mock_conn,
                quiz_id=2,
                question_text="Câu hỏi mẫu",
                option_a="A1",
                option_b="B1",
                option_c="C1",
                option_d="D1",
                correct_option="E",
            )

    def test_tao_quiz_kem_cau_hoi_thanh_cong(self):
        mock_conn = MagicMock()
        mock_cursor = MagicMock()
        mock_conn.cursor.return_value = mock_cursor
        mock_cursor.fetchone.return_value = (15,)

        payload = {
            "course_id": 1,
            "title": "Kiểm tra giữa kỳ",
            "questions": [
                {
                    "question_text": "HTTP status 201 nghĩa là gì?",
                    "option_a": "OK",
                    "option_b": "Created",
                    "option_c": "Bad Request",
                    "option_d": "Not Found",
                    "correct_option": "B",
                }
            ],
        }

        body, status = tao_quiz_kem_cau_hoi(mock_conn, payload)
        self.assertEqual(status, 201)
        self.assertEqual(body["quiz_id"], 15)
        self.assertEqual(body["total_questions"], 1)
        mock_conn.commit.assert_called_once()

    def test_tao_quiz_kem_cau_hoi_thieu_cau_hoi(self):
        mock_conn = MagicMock()
        body, status = tao_quiz_kem_cau_hoi(
            mock_conn,
            {"course_id": 1, "title": "Quiz rỗng", "questions": []},
        )
        self.assertEqual(status, 400)
        self.assertIn("error", body)


if __name__ == "__main__":
    unittest.main()