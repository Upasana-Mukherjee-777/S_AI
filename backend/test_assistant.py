import json
import os
import unittest

from backend.lib.assistant import extract_profile_from_text, generate_assistant_reply
from backend.models.schemes import AssistantChatRequest


class AssistantTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        data_path = os.path.join(os.path.dirname(__file__), "data", "schemes.json")
        with open(data_path, "r", encoding="utf-8") as f:
            cls.schemes = json.load(f)

    def test_extract_profile_student(self) -> None:
        profile, updated = extract_profile_from_text(
            "I am a 19-year-old female OBC student in rural Bihar looking for scholarships"
        )
        self.assertTrue(updated)
        self.assertIsNotNone(profile)
        assert profile is not None
        self.assertEqual(profile.state, "Bihar")
        self.assertEqual(profile.age, 19)
        self.assertEqual(profile.gender, "Female")
        self.assertEqual(profile.social_category, "OBC")
        self.assertEqual(profile.residence, "Rural")
        self.assertEqual(profile.occupation, "Student")
        self.assertIn("Education & Scholarships", profile.support_types)

    def test_generate_assistant_reply_greeting(self) -> None:
        resp = generate_assistant_reply(AssistantChatRequest(message="hello"), self.schemes)
        self.assertIn("Sahayak AI Assistant", resp.reply)
        self.assertGreater(len(resp.quick_replies), 0)

    def test_generate_assistant_reply_farmer_search(self) -> None:
        resp = generate_assistant_reply(
            AssistantChatRequest(
                message="I am a 45 year old farmer in Madhya Pradesh looking for crop and irrigation schemes"
            ),
            self.schemes,
        )
        self.assertIsNotNone(resp.extracted_profile)
        self.assertGreater(len(resp.suggested_schemes), 0)
        self.assertEqual(resp.mode, "smart-rag")

    def test_generate_assistant_reply_specific_scheme(self) -> None:
        sample = self.schemes[0]
        resp = generate_assistant_reply(
            AssistantChatRequest(
                message="What documents are required and am I eligible?",
                scheme_slug=sample["slug"],
            ),
            self.schemes,
        )
        self.assertIn(sample["name"], resp.reply)
        self.assertEqual(len(resp.suggested_schemes), 1)
        self.assertEqual(resp.suggested_schemes[0].slug, sample["slug"])


if __name__ == "__main__":
    unittest.main()
