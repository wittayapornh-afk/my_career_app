from django.db import models

class Major(models.Model):
    name = models.CharField(max_length=200) # ชื่อสาขา
    description = models.TextField()        # คำอธิบาย
    
    def __str__(self):
        return self.name