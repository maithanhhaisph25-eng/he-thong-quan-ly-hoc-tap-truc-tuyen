import sys
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, "backend/python_auth")
from app import app
from quiz_grading import tao_bai_quiz, tao_quiz_kem_cau_hoi, them_cau_hoi_quiz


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