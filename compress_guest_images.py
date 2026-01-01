#!/usr/bin/env python3
"""
批量压缩嘉宾照片脚本
将 static/guests-temp/ 目录下的所有图片压缩到合理大小
"""

import os
from pathlib import Path
from PIL import Image
import sys

def compress_image(image_path, target_size_kb=150, quality_start=85):
    """
    压缩单个图片文件
    
    Args:
        image_path: 图片路径
        target_size_kb: 目标文件大小（KB）
        quality_start: 起始压缩质量
    """
    try:
        # 获取原始文件大小
        original_size = os.path.getsize(image_path) / 1024
        
        # 如果已经小于目标大小，跳过
        if original_size <= target_size_kb:
            print(f"✓ 跳过 {image_path.name} (已达标: {original_size:.1f}KB)")
            return {
                'path': str(image_path),
                'original_size': original_size,
                'new_size': original_size,
                'status': 'skipped'
            }
        
        # 打开图片
        img = Image.open(image_path)
        
        # 转换 RGBA 到 RGB（如果需要）
        if img.mode in ('RGBA', 'LA', 'P'):
            background = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P':
                img = img.convert('RGBA')
            background.paste(img, mask=img.split()[-1] if img.mode in ('RGBA', 'LA') else None)
            img = background
        
        # 调整尺寸（如果图片太大）
        max_dimension = 800
        if max(img.size) > max_dimension:
            ratio = max_dimension / max(img.size)
            new_size = tuple(int(dim * ratio) for dim in img.size)
            img = img.resize(new_size, Image.Resampling.LANCZOS)
            print(f"  📐 调整尺寸: {img.size}")
        
        # 尝试不同的压缩质量
        quality = quality_start
        temp_path = image_path.with_suffix('.tmp.jpg')
        
        while quality > 30:
            # 保存为临时文件
            img.save(temp_path, 'JPEG', quality=quality, optimize=True)
            
            # 检查文件大小
            current_size = os.path.getsize(temp_path) / 1024
            
            if current_size <= target_size_kb:
                # 替换原文件
                if image_path.suffix.lower() == '.png':
                    # PNG 转 JPG，重命名
                    new_path = image_path.with_suffix('.jpg')
                    temp_path.replace(new_path)
                    # 删除原 PNG 文件
                    image_path.unlink()
                    final_path = new_path
                else:
                    temp_path.replace(image_path)
                    final_path = image_path
                
                print(f"✓ 压缩成功 {final_path.name}: {original_size:.1f}KB → {current_size:.1f}KB (质量: {quality})")
                
                return {
                    'path': str(final_path),
                    'original_size': original_size,
                    'new_size': current_size,
                    'quality': quality,
                    'status': 'compressed'
                }
            
            # 降低质量继续尝试
            quality -= 5
        
        # 如果无法达到目标大小，使用最后的结果
        current_size = os.path.getsize(temp_path) / 1024
        if image_path.suffix.lower() == '.png':
            new_path = image_path.with_suffix('.jpg')
            temp_path.replace(new_path)
            image_path.unlink()
            final_path = new_path
        else:
            temp_path.replace(image_path)
            final_path = image_path
        
        print(f"⚠ 尽力压缩 {final_path.name}: {original_size:.1f}KB → {current_size:.1f}KB (质量: {quality})")
        
        return {
            'path': str(final_path),
            'original_size': original_size,
            'new_size': current_size,
            'quality': quality,
            'status': 'partial'
        }
        
    except Exception as e:
        print(f"✗ 错误 {image_path.name}: {str(e)}")
        return {
            'path': str(image_path),
            'status': 'error',
            'error': str(e)
        }

def compress_directory(directory_path, target_size_kb=150):
    """
    压缩目录下的所有图片
    """
    directory = Path(directory_path)
    
    if not directory.exists():
        print(f"错误: 目录不存在 {directory}")
        return
    
    # 查找所有图片文件
    image_extensions = {'.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG'}
    image_files = []
    
    for ext in image_extensions:
        image_files.extend(directory.rglob(f'*{ext}'))
    
    if not image_files:
        print("未找到图片文件")
        return
    
    print(f"\n找到 {len(image_files)} 个图片文件")
    print(f"目标大小: {target_size_kb}KB\n")
    print("=" * 80)
    
    results = []
    
    for i, image_path in enumerate(image_files, 1):
        print(f"\n[{i}/{len(image_files)}] 处理: {image_path.relative_to(directory)}")
        result = compress_image(image_path, target_size_kb)
        results.append(result)
    
    # 生成报告
    print("\n" + "=" * 80)
    print("\n📊 压缩报告:")
    print("=" * 80)
    
    compressed = [r for r in results if r['status'] == 'compressed']
    skipped = [r for r in results if r['status'] == 'skipped']
    partial = [r for r in results if r['status'] == 'partial']
    errors = [r for r in results if r['status'] == 'error']
    
    total_original = sum(r.get('original_size', 0) for r in results if 'original_size' in r)
    total_new = sum(r.get('new_size', 0) for r in results if 'new_size' in r)
    
    print(f"\n✓ 成功压缩: {len(compressed)} 个文件")
    print(f"⊘ 已达标跳过: {len(skipped)} 个文件")
    print(f"⚠ 部分压缩: {len(partial)} 个文件")
    print(f"✗ 错误: {len(errors)} 个文件")
    
    print(f"\n总体积: {total_original:.1f}KB → {total_new:.1f}KB")
    if total_original > 0:
        reduction = ((total_original - total_new) / total_original) * 100
        print(f"节省空间: {total_original - total_new:.1f}KB ({reduction:.1f}%)")
    
    if errors:
        print("\n错误列表:")
        for err in errors:
            print(f"  - {err['path']}: {err.get('error', 'Unknown')}")
    
    print("\n✅ 压缩完成！")

if __name__ == '__main__':
    # 设置目录路径
    script_dir = Path(__file__).parent
    guests_dir = script_dir / 'static' / 'guests-temp'
    
    print("🖼️  嘉宾照片批量压缩工具")
    print("=" * 80)
    print(f"目标目录: {guests_dir}")
    
    compress_directory(guests_dir, target_size_kb=150)
