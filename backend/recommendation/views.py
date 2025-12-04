from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Major

class RecommendView(APIView):
    def post(self, request):
        data = request.data
        answers = data.get('answers', [])
        grades = data.get('grades', {}) # <--- ดึงข้อมูลเกรดมาใช้

        # Validation
        if len(answers) < 33:
            return Response({"error": "กรุณาตอบคำถามให้ครบ 33 ข้อ"}, status=400)

        # 1. จับกลุ่มคะแนน (Mapping)
        # เพิ่ม: 'gpa_key' (วิชา GPA ที่เกี่ยวข้อง) และ 'gpa_weight' (น้ำหนัก)
        major_mapping = [
            #                                           (GPA Key, Weight)
            ("คณิตศาสตร์ (Mathematics)", 0, 3, 'math', 0.25),
            ("วิทยาการข้อมูล (Data Science)", 3, 6, 'math', 0.25),
            ("เคมี (Chemistry)", 6, 9, 'sci', 0.25),
            ("ชีววิทยา (Biology)", 9, 12, 'sci', 0.25),
            ("วิทยาศาสตร์สิ่งแวดล้อม", 12, 15, 'sci', 0.1),
            ("วิทยาการคอมพิวเตอร์ (Computer Science)", 15, 18, 'math', 0.25),
            ("เทคโนโลยีสารสนเทศ (IT)", 18, 21, None, 0.0),
            ("มัลติมีเดียและแอนิเมชัน", 21, 24, None, 0.0),
            ("อาชีวอนามัยและความปลอดภัย (OHS)", 24, 27, None, 0.0),
            ("วิทยาศาสตร์การกีฬา", 27, 30, None, 0.0),
            ("การจัดการสุขภาพผู้สูงอายุ", 30, 33, None, 0.0)
        ]

        results = []

        # 2. คำนวณ (New Logic: Combine Survey Score and GPA)
        for name, start, end, gpa_key, gpa_weight in major_mapping:
            sub_scores = answers[start:end]
            
            # 1. คะแนนจากแบบสอบถาม (Survey Score)
            avg_survey_score = sum(sub_scores) / 3.0

            # 2. คะแนนจากเกรด (GPA Score)
            gpa_score = 0.0
            if gpa_key and gpa_key in grades and grades[gpa_key] is not None:
                # แปลง GPA (เต็ม 4.0) ให้เป็นสเกลเดียวกับแบบสอบถาม (เต็ม 5.0)
                # สูตร: (GPA / 4.0) * 5.0
                scaled_gpa = (grades[gpa_key] / 4.0) * 5.0
                gpa_score = scaled_gpa
            
            # 3. รวมคะแนนถ่วงน้ำหนัก (Final Weighted Score)
            avg_score = (avg_survey_score * (1 - gpa_weight)) + (gpa_score * gpa_weight)
            
            # ตรวจสอบไม่ให้คะแนนเกิน 5.0
            avg_score = min(avg_score, 5.0)

            # ดึงคำอธิบาย (ตรรกะเดิม)
            try:
                major_obj = Major.objects.get(name=name)
                desc = major_obj.description
            except Major.DoesNotExist:
                desc = "ยังไม่มีคำอธิบายสาขาในฐานข้อมูล (โปรดทำขั้นตอนที่ 2)" # แก้ข้อความให้ชัดเจน
            # ... ส่วนที่เหลือของตรรกะเดิม
            
            # ...
            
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