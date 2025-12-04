from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Major

class RecommendView(APIView):
    def post(self, request):
        data = request.data
        answers = data.get('answers', [])

        # Validation
        if len(answers) < 33:
            return Response({"error": "กรุณาตอบคำถามให้ครบ 33 ข้อ"}, status=400)

        # 1. จับกลุ่มคะแนน (Mapping)
        major_mapping = [
            ("คณิตศาสตร์ (Mathematics)", 0, 3),
            ("วิทยาการข้อมูล (Data Science)", 3, 6),
            ("เคมี (Chemistry)", 6, 9),
            ("ชีววิทยา (Biology)", 9, 12),
            ("วิทยาศาสตร์สิ่งแวดล้อม", 12, 15),
            ("วิทยาการคอมพิวเตอร์ (Computer Science)", 15, 18),
            ("เทคโนโลยีสารสนเทศ (IT)", 18, 21),
            ("มัลติมีเดียและแอนิเมชัน", 21, 24),
            ("อาชีวอนามัยและความปลอดภัย (OHS)", 24, 27),
            ("วิทยาศาสตร์การกีฬา", 27, 30),
            ("การจัดการสุขภาพผู้สูงอายุ", 30, 33)
        ]

        results = []

        # 2. คำนวณ
        for name, start, end in major_mapping:
            sub_scores = answers[start:end]
            avg_score = sum(sub_scores) / 3.0

            if avg_score >= 4.0:
                label = "เหมาะสมมากที่สุด"
                color = "success"
            elif avg_score >= 3.5:
                label = "เหมาะสม"
                color = "primary"
            elif avg_score >= 3.0:
                label = "อาจเหมาะสม"
                color = "warning"
            else:
                label = "ไม่เหมาะ"
                color = "danger"

            # ดึงคำอธิบาย
            try:
                major_obj = Major.objects.get(name=name)
                desc = major_obj.description
            except Major.DoesNotExist:
                desc = ""

            results.append({
                "major": name,
                "average": round(avg_score, 2),
                "label": label,
                "color": color,
                "reason": desc
            })

        # 3. เรียงลำดับ
        results.sort(key=lambda x: x['average'], reverse=True)
        return Response(results[:3])