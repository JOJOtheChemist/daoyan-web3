
import json
import re
import random

def get_identities(title):
    ids = []
    if not title:
        return ["嘉宾"]
        
    if re.search(r'创始人|CEO|合伙人|负责人|创业者', title):
        ids.append("创业者")
    if re.search(r'投资|创投|VC|PE', title):
        ids.append("投资人")
    if re.search(r'博士|讲师|教授|学者|专家|研究员', title):
        ids.append("行业专家")
    if re.search(r'程序|架构|开发|技术|工程师', title):
        ids.append("开发者")
    if re.search(r'运营|市场|策划|主持人|主持', title):
        ids.append("运营者")
    if re.search(r'博主|大V|UP主|创作者|自媒体', title):
        ids.append("自媒体")
    if re.search(r'设计师|视觉|美术|设计', title):
        ids.append("设计师")
        
    if not ids:
        ids.append("嘉宾")
        
    return ids

def generate_stats():
    # Only keep the total capacity as a static field
    # current and ratios are now calculated dynamically in the cloud
    return {
        "total": 100
    }

file_path = '/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/static/activity-temp/official_activities.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Extract the list from the export const
match = re.search(r'export const officialActivities = (\[.*\]);', content, re.DOTALL)
if not match:
    print("Could not find officialActivities array")
    exit(1)

activities = json.loads(match.group(1))

for act in activities:
    # Update registration stats
    act["registration_stats"] = generate_stats()
    
    # Update guests
    if "raw_guests" in act:
        for guest in act["raw_guests"]:
            guest["identities"] = get_identities(guest.get("title", ""))

# Write back
new_json = json.dumps(activities, indent=2, ensure_ascii=False)
new_content = f"export const officialActivities = {new_json};"

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Updated official_activities.js successfully")
