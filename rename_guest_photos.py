#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
将 guests-temp 目录中的 guest 图片文件名改成对应的嘉宾名字
支持两种数据结构：
1. info.json 中包含所有嘉宾信息（activity_01-06, 25-47）
2. guests/guest_X.json 单独文件（activity_07-24）
"""
import os
import json
import shutil
import re

# 源目录
REFERENCE_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报"
GUESTS_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/static/guests-temp"

def sanitize_filename(name):
    """
    清理文件名，移除不合法字符
    """
    # 移除特殊字符，只保留中文、英文、数字和基本符号
    name = re.sub(r'[<>:"/\\|?*]', '', name)
    # 移除前后空格
    name = name.strip()
    return name

def get_guest_info_from_info_json(activity_folder):
    """
    从 info.json 中获取嘉宾信息（方式1）
    返回: {guest_index: name} 的字典
    """
    json_path = os.path.join(REFERENCE_DIR, activity_folder, 'info.json')
    if not os.path.exists(json_path):
        return None
    
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            info = json.load(f)
        
        guests = info.get('guests', [])
        if not guests:
            return {}
        
        # 构建 {guest_index: name} 映射
        # guest_2 对应 guests[0], guest_3 对应 guests[1], 以此类推
        guest_map = {}
        for i, guest in enumerate(guests):
            guest_index = i + 2  # 从 guest_2 开始
            name = guest.get('name', '')
            if name:
                guest_map[guest_index] = name
        
        return guest_map
    except Exception as e:
        print(f"  ✗ 读取 info.json 失败: {e}")
        return None

def get_guest_info_from_separate_files(activity_folder):
    """
    从 guests/guest_X.json 单独文件中获取嘉宾信息（方式2）
    返回: {guest_index: name} 的字典
    """
    guests_dir = os.path.join(REFERENCE_DIR, activity_folder, 'guests')
    if not os.path.exists(guests_dir):
        return None
    
    try:
        guest_map = {}
        # 查找所有 guest_X.json 文件
        for filename in os.listdir(guests_dir):
            match = re.match(r'guest_(\d+)\.json', filename)
            if not match:
                continue
            
            guest_index = int(match.group(1))
            json_path = os.path.join(guests_dir, filename)
            
            try:
                with open(json_path, 'r', encoding='utf-8') as f:
                    guest_data = json.load(f)
                
                name = guest_data.get('name', '')
                if name:
                    guest_map[guest_index] = name
            except Exception as e:
                print(f"  ✗ 读取 {filename} 失败: {e}")
                continue
        
        return guest_map if guest_map else None
    except Exception as e:
        print(f"  ✗ 读取 guests 目录失败: {e}")
        return None

def rename_guest_photos():
    """
    重命名所有嘉宾照片
    """
    total_renamed = 0
    total_skipped = 0
    errors = []
    
    # 遍历所有活动目录
    for activity_folder in sorted(os.listdir(GUESTS_DIR)):
        if not activity_folder.startswith('activity_'):
            continue
        
        activity_path = os.path.join(GUESTS_DIR, activity_folder)
        if not os.path.isdir(activity_path):
            continue
        
        # 尝试两种方式获取嘉宾信息
        guest_map = get_guest_info_from_info_json(activity_folder)
        if guest_map is None:
            guest_map = get_guest_info_from_separate_files(activity_folder)
        
        if guest_map is None:
            print(f"⚠️  {activity_folder}: 找不到嘉宾信息，跳过")
            total_skipped += 1
            continue
        
        if not guest_map:
            print(f"⚠️  {activity_folder}: 没有嘉宾信息，跳过")
            total_skipped += 1
            continue
        
        # 获取该活动目录下的所有照片文件
        photo_files = sorted([f for f in os.listdir(activity_path) 
                            if f.startswith('guest_') and f.endswith(('.png', '.jpg', '.jpeg'))])
        
        if not photo_files:
            print(f"⚠️  {activity_folder}: 没有找到嘉宾照片文件，跳过")
            total_skipped += 1
            continue
        
        print(f"\n处理 {activity_folder}:")
        renamed_count = 0
        
        # 遍历所有照片文件
        for photo_file in photo_files:
            # 提取 guest 编号 (guest_2_photo.png -> 2)
            match = re.match(r'guest_(\d+)_photo\.(\w+)', photo_file)
            if not match:
                print(f"  ✗ 无法解析文件名: {photo_file}")
                continue
            
            guest_index = int(match.group(1))
            file_ext = match.group(2)
            
            # 从映射中获取名字
            guest_name = guest_map.get(guest_index)
            if not guest_name:
                print(f"  ✗ guest_{guest_index} 没有对应的名字信息")
                continue
            
            # 清理文件名
            clean_name = sanitize_filename(guest_name)
            new_filename = f"{clean_name}.{file_ext}"
            
            old_path = os.path.join(activity_path, photo_file)
            new_path = os.path.join(activity_path, new_filename)
            
            # 检查新文件名是否已存在
            if os.path.exists(new_path) and old_path != new_path:
                print(f"  ⚠️  {photo_file} -> {new_filename} (文件已存在，跳过)")
                continue
            
            # 重命名文件
            try:
                os.rename(old_path, new_path)
                print(f"  ✓ {photo_file} -> {new_filename}")
                renamed_count += 1
                total_renamed += 1
            except Exception as e:
                error_msg = f"{activity_folder}/{photo_file}: {e}"
                print(f"  ✗ 重命名失败: {error_msg}")
                errors.append(error_msg)
        
        if renamed_count == 0:
            total_skipped += 1
    
    # 打印总结
    print(f"\n{'='*60}")
    print(f"重命名完成！")
    print(f"成功重命名: {total_renamed} 个文件")
    print(f"跳过: {total_skipped} 个活动")
    
    if errors:
        print(f"\n错误列表 ({len(errors)} 个):")
        for error in errors:
            print(f"  - {error}")
    
    print(f"{'='*60}")

if __name__ == "__main__":
    rename_guest_photos()
