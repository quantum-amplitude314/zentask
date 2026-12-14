import {IconButton, Input, InputGroup, type InputProps} from '@chakra-ui/react';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import hideIcon from '../assets/icons/icon-hide.svg';
import showIcon from '../assets/icons/icon-show.svg';
import {AssetIcon} from './AssetIcon';

/** A password input with the prototype's eye button, which shows and hides the password. */
export function PasswordInput(props: InputProps) {
  const {t} = useTranslation();
  const [visible, setVisible] = useState(false);

  return (
    <InputGroup
      endElement={
        <IconButton
          type="button"
          variant="plain"
          size="sm"
          aria-label={t(visible ? 'password.hide' : 'password.show')}
          onClick={() => setVisible((shown) => !shown)}
        >
          <AssetIcon src={visible ? hideIcon : showIcon} />
        </IconButton>
      }
    >
      <Input {...props} type={visible ? 'text' : 'password'} />
    </InputGroup>
  );
}
