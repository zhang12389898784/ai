/**
 * 原地三路快速排序实现
 * @param {Array} arr - 待排序数组
 * @param {number} left - 左边界
 * @param {number} right - 右边界
 */
function quickSort(arr, left = 0, right = arr.length - 1) {
  // 小数组使用插入排序优化
  if (right - left + 1 <= 10) {
    insertionSort(arr, left, right);
    return;
  }

  // 随机选择基准索引
  const pivot = arr[randomPivotIndex(left, right)];
  let lt = left;
  let gt = right;
  let i = left;

  // 三路分区
  while (i <= gt) {
    if (arr[i] < pivot) {
      [arr[i], arr[lt]] = [arr[lt], arr[i]];
      lt++;
      i++;
    } else if (arr[i] > pivot) {
      [arr[i], arr[gt]] = [arr[gt], arr[i]];
      gt--;
    } else {
      i++;
    }
  }

  // 尾递归优化：先处理小分区
  if (lt - left < right - gt) {
    quickSort(arr, left, lt - 1);
    quickSort(arr, gt + 1, right);
  } else {
    quickSort(arr, gt + 1, right);
    quickSort(arr, left, lt - 1);
  }
}

/**
 * 随机选择基准索引
 */
function randomPivotIndex(left, right) {
  return Math.floor(Math.random() * (right - left + 1)) + left;
}

/**
 * 插入排序优化小数组
 */
function insertionSort(arr, left, right) {
  for (let i = left + 1; i <= right; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= left && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}

// 测试用例
const testArray = [34, 7, 23, 32, 5, 62, 32, 2, 18, 1, 1, 4, 17];
console.log('原始数组:', testArray);
quickSort(testArray);
console.log('排序结果:', testArray);