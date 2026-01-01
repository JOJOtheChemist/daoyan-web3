#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
压缩并复制缺失的活动封面图片
"""
import os
from PIL import Image
import shutil

# 源目录和目标目录
SOURCE_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报"
TARGET_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/static/activity-temp"

# 需要处理的活动编号（07-24）
ACTIVITY_NUMBERS = list(range(7, 25))

def compress_image(input_path, output_path, quality=85, max_width=1200):
    """
    压缩图片
    :param input_path: 输入图片路径
    :param output_path: 输出图片路径
    :param quality: JPG质量 (1-100)
    :param max_width: 最大宽度
    """
    try:
        with Image.open(input_path) as img:
            # 转换为RGB模式（如果是PNG或其他格式）
            if img.mode in ('RGBA', 'LA', 'P'):
                # 创建白色背景
                background = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                if img.mode in ('RGBA', 'LA'):
                    background.paste(img, mask=img.split()[-1])
                    img = background
                else:
                    img = img.convert('RGB')
            elif img.mode != 'RGB':
                img = img.convert('RGB')
            
            # 调整尺寸
            if img.width > max_width:
                ratio = max_width / img.width
                new_height = int(img.height * ratio)
                img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
            
            # 保存为JPG
            img.save(output_path, 'JPEG', quality=quality, optimize=True)
            
            # 获取压缩前后的文件大小
            original_size = os.path.getsize(input_path)
            compressed_size = os.path.getsize(output_path)
            compression_ratio = (1 - compressed_size / original_size) * 100
            
            print(f"✓ 压缩成功: {os.path.basename(output_path)}")
            print(f"  原始大小: {original_size / 1024:.1f}KB")
            print(f"  压缩后: {compressed_size / 1024:.1f}KB")
            print(f"  压缩率: {compression_ratio:.1f}%")
            
            return True
    except Exception as e:
        print(f"✗ 压缩失败 {input_path}: {e}")
        return False

def process_missing_covers():
    """处理缺失的活动封面"""
    os.makedirs(TARGET_DIR, exist_ok=True)
    
    processed_count = 0
    skipped_count = 0
    
    for num in ACTIVITY_NUMBERS:
        activity_num_str = f"{num:02d}"
        output_filename = f"activity_{activity_num_str}_cover.jpg"
        output_path = os.path.join(TARGET_DIR, output_filename)
        
        # 检查是否已存在
        if os.path.exists(output_path):
            print(f"⊙ 跳过 activity_{activity_num_str} - 已存在")
            skipped_count += 1
            continue
        
        # 查找源文件
        # 尝试 (1).jpg 和 (1).png 格式
        source_file = None
        for ext in ['jpg', 'png', 'jfif']:
            potential_source = os.path.join(SOURCE_DIR, f"{activity_num_str} (1).{ext}")
            if os.path.exists(potential_source):
                source_file = potential_source
                break
        
        if not source_file:
            print(f"✗ 找不到源文件: {activity_num_str} (1).[jpg/png/jfif]")
            continue
        
        # 压缩并复制
        print(f"\n处理 activity_{activity_num_str}:")
        if compress_image(source_file, output_path):
            processed_count += 1
    
    print(f"\n{'='*50}")
    print(f"处理完成！")
    print(f"新压缩: {processed_count} 个")
    print(f"已存在: {skipped_count} 个")
    print(f"{'='*50}")

if __name__ == "__main__":
    process_missing_covers()
