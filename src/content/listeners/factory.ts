/**
 * Listener factory pattern for cleaner initialization
 */

import { BaseListener } from './base';
import { GitHubPageType } from '../router';
import { IssuesListener } from './issues';
import { HomeListener } from './home';
import { logger } from '../utils/logger';

export function createListener(pageType: GitHubPageType): BaseListener | null {
  switch (pageType) {
    case GitHubPageType.HOME:
      logger.debug('Factory', 'Creating HomeListener');
      return new HomeListener();

    case GitHubPageType.ISSUES:
    case GitHubPageType.PULLS:
      logger.debug('Factory', 'Creating IssuesListener');
      return new IssuesListener();

    case GitHubPageType.ISSUE:
    case GitHubPageType.PULL:
    case GitHubPageType.PULL_FILES:
      logger.info('Factory', 'Individual issue/PR page detected, extension disabled');
      return null;

    default:
      logger.debug('Factory', 'Unsupported page type, skipping');
      return null;
  }
}
