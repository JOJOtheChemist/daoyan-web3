#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从参考目录的JSON文件中提取嘉宾信息，生成更新脚本所需的数据
"""
import os
import json
import re

# 源目录
REFERENCE_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报"
OUTPUT_FILE = "/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/utils/db-seed/data/guest-updates.js"

def extract_guests_from_info_json(activity_folder):
    """从 info.json 中提取嘉宾信息"""
    json_path = os.path.join(REFERENCE_DIR, activity_folder, 'info.json')
    if not os.path.exists(json_path):
        return None
    
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            info = json.load(f)
        
        guests = info.get('guests', [])
        if not guests:
            return []
        
        result = []
        for guest in guests:
            name = guest.get('name', '').strip()
            intro = guest.get('title', '').strip() or guest.get('intro', '').strip()
            
            if name:
                result.append({
                    'name': name,
                    'intro': intro
                })
        
        return result
    except Exception as e:
        print(f"  ✗ 读取 {activity_folder}/info.json 失败: {e}")
        return None

def extract_guests_from_separate_files(activity_folder):
    """从 guests/guest_X.json 文件中提取嘉宾信息"""
    guests_dir = os.path.join(REFERENCE_DIR, activity_folder, 'guests')
    if not os.path.exists(guests_dir):
        return None
    
    try:
        result = []
        # 查找所有 guest_X.json 文件
        for filename in sorted(os.listdir(guests_dir)):
            match = re.match(r'guest_(\d+)\.json', filename)
            if not match:
                continue
            
            json_path = os.path.join(guests_dir, filename)
            
            try:
                with open(json_path, 'r', encoding='utf-8') as f:
                    guest_data = json.load(f)
                
                name = guest_data.get('name', '').strip()
                intro = guest_data.get('intro', '').strip() or guest_data.get('title', '').strip()
                
                if name:
                    result.append({
                        'name': name,
                        'intro': intro
                    })
            except Exception as e:
                print(f"  ✗ 读取 {filename} 失败: {e}")
                continue
        
        return result if result else None
    except Exception as e:
        print(f"  ✗ 读取 {activity_folder}/guests 目录失败: {e}")
        return None

def generate_guest_updates():
    """生成嘉宾更新数据"""
    all_guests = {}  # {name: bio}
    activity_count = 0
    guest_count = 0
    
    print("开始提取嘉宾信息...\n")
    print("只处理 activity_07 到 activity_24（使用单独JSON文件格式的活动）\n")
    
    # 只遍历 activity_07 到 activity_24
    for num in range(7, 25):
        activity_folder = f'activity_{num:02d}'
        activity_path = os.path.join(REFERENCE_DIR, activity_folder)
        
        if not os.path.isdir(activity_path):
            continue
        
        # 只使用单独文件方式获取嘉宾信息
        guests = extract_guests_from_separate_files(activity_folder)
        
        if guests is None or not guests:
            continue
        
        print(f"✓ {activity_folder}: 找到 {len(guests)} 个嘉宾")
        activity_count += 1
        
        # 合并嘉宾信息（如果同名嘉宾出现多次，保留最长的bio）
        for guest in guests:
            name = guest['name']
            bio = guest['intro']  # 从JSON读取的是intro，但我们要存为bio
            
            if name in all_guests:
                # 保留更长的介绍
                if len(bio) > len(all_guests[name]):
                    all_guests[name] = bio
            else:
                all_guests[name] = bio
                guest_count += 1
    
    print(f"\n{'='*60}")
    print(f"提取完成！")
    print(f"活动数: {activity_count}")
    print(f"去重后嘉宾数: {len(all_guests)}")
    print(f"{'='*60}\n")
    
    # 生成 JavaScript 文件
    js_content = """/**
 * 从参考数据中提取的嘉宾信息（只包含 activity_07-24）
 * 自动生成，请勿手动编辑
 */

export const guestUpdates = [
"""
    
    for name, bio in sorted(all_guests.items()):
        # 转义特殊字符
        bio_escaped = bio.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')
        
        js_content += f"""    {{
        name: "{name}",
        bio: "{bio_escaped}"
    }},
"""
    
    js_content += """];

export default guestUpdates;
"""
    
    # 写入文件
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(js_content)
    
    print(f"✅ 已生成文件: {OUTPUT_FILE}")
    print(f"   包含 {len(all_guests)} 个嘉宾的更新数据")
    
    return all_guests

if __name__ == "__main__":
    generate_guest_updates()
