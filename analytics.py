import pandas as pd
import numpy as np


def get_task_analytics(tasks):
    """
    Compute task analytics using Pandas & NumPy.
    :param tasks: list of Task model instances
    :return: dict with analytics data
    """
    if not tasks:
        return {
            'total': 0,
            'completed': 0,
            'pending': 0,
            'in_progress': 0,
            'completion_percentage': 0.0,
            'priority_breakdown': {'High': 0, 'Medium': 0, 'Low': 0},
        }

    data = [task.to_dict() for task in tasks]
    df = pd.DataFrame(data)

    total = len(df)
    completed = int((df['status'] == 'Completed').sum())
    pending = int((df['status'] == 'Pending').sum())
    in_progress = int((df['status'] == 'In Progress').sum())

    # NumPy-based completion percentage
    completion_percentage = float(np.round((completed / total) * 100, 2)) if total > 0 else 0.0

    priority_counts = df['priority'].value_counts().to_dict()
    priority_breakdown = {
        'High': int(priority_counts.get('High', 0)),
        'Medium': int(priority_counts.get('Medium', 0)),
        'Low': int(priority_counts.get('Low', 0)),
    }

    return {
        'total': total,
        'completed': completed,
        'pending': pending,
        'in_progress': in_progress,
        'completion_percentage': completion_percentage,
        'priority_breakdown': priority_breakdown,
    }
